import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { requireAuth } from '../middleware/auth.js';
import { uploadReferenceImage } from '../services/storage.js';
import { CreditService } from '../services/credits.js';
import { NanoBananaProvider } from '../services/ai/NanoBananaProvider.js';
import { getOne, getAll, runQuery } from '../db/index.js';

const router = express.Router();
const nanoBananaProvider = new NanoBananaProvider();
const COST_PER_GEN = parseInt(process.env.CREDIT_COST_PER_GENERATION || '3', 10);

// Generate New Thumbnail
router.post('/generate', requireAuth, uploadReferenceImage.single('referenceImage'), async (req, res) => {
  const userId = req.user.id;
  const {
    prompt,
    aspectRatio = '16:9',
    style = 'Cinematic',
    variations = 1,
    negativePrompt = '',
    lighting = '',
    composition = '',
    colorPreference = '',
    textPlacement = '',
    projectId
  } = req.body;

  if (!prompt || prompt.trim().length === 0) {
    return res.status(400).json({ error: 'Please enter a description for the thumbnail' });
  }

  // 1. Validate credit balance before processing
  const hasCredits = await CreditService.hasSufficientCredits(userId, COST_PER_GEN);
  if (!hasCredits) {
    return res.status(402).json({
      error: `Insufficient credits. You need ${COST_PER_GEN} credits to generate this thumbnail.`,
      code: 'INSUFFICIENT_CREDITS',
      cost: COST_PER_GEN
    });
  }

  let creditDeductionResult = null;

  try {
    // 2. Atomically reserve/deduct credits
    creditDeductionResult = await CreditService.deductCredits(userId, COST_PER_GEN);

    // 3. Prepare AI request parameters
    const referenceImagePath = req.file ? req.file.path : null;
    const advancedOptions = {
      negativePrompt,
      lighting,
      composition,
      colorPreference,
      textPlacement
    };

    // 4. Call Nano Banana AI Provider
    const generationResult = await nanoBananaProvider.generateThumbnail({
      prompt: prompt.trim(),
      referenceImagePath,
      aspectRatio,
      style,
      variations: parseInt(variations, 10) || 1,
      advancedOptions
    });

    // 5. Store thumbnail record in database
    const thumbnailId = `th_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const inputImageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    await runQuery(
      `INSERT INTO thumbnails (
        id, user_id, prompt, negative_prompt, input_image, output_image,
        aspect_ratio, resolution, style, variations_count, credits_used,
        status, provider, metadata, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [
        thumbnailId,
        userId,
        prompt.trim(),
        negativePrompt || null,
        inputImageUrl,
        generationResult.imageUrl,
        aspectRatio,
        generationResult.metadata.resolution || '1280x720',
        style,
        parseInt(variations, 10) || 1,
        COST_PER_GEN,
        'completed',
        'nano_banana',
        JSON.stringify(generationResult.metadata)
      ]
    );

    // Optionally assign to project if selected
    if (projectId) {
      const project = await getOne('SELECT id FROM projects WHERE id = ? AND user_id = ?', [projectId, userId]);
      if (project) {
        await runQuery(
          'INSERT OR IGNORE INTO project_thumbnails (project_id, thumbnail_id) VALUES (?, ?)',
          [projectId, thumbnailId]
        );
      }
    }

    const savedThumbnail = await getOne('SELECT * FROM thumbnails WHERE id = ?', [thumbnailId]);

    return res.status(201).json({
      message: 'Thumbnail created successfully',
      thumbnail: savedThumbnail,
      credits: {
        cost: COST_PER_GEN,
        remaining: creditDeductionResult.newBalance
      }
    });
  } catch (err) {
    console.error('Generation failure:', err);

    // If credits were deducted but generation crashed, refund immediately
    if (creditDeductionResult) {
      await CreditService.refundCredits(userId, COST_PER_GEN, 'generation_exception_refund');
    }

    return res.status(err.statusCode || 500).json({
      error: err.message || 'Something went wrong during thumbnail generation. Your credits have not been consumed.',
      code: err.code || 'GENERATION_FAILED'
    });
  }
});

// List User's Generated Thumbnails
router.get('/', requireAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search ? `%${req.query.search.trim()}%` : null;
    const style = req.query.style || null;

    let countSql = 'SELECT COUNT(*) as total FROM thumbnails WHERE user_id = ?';
    let dataSql = 'SELECT * FROM thumbnails WHERE user_id = ?';
    const params = [req.user.id];
    const countParams = [req.user.id];

    if (search) {
      countSql += ' AND prompt LIKE ?';
      dataSql += ' AND prompt LIKE ?';
      countParams.push(search);
      params.push(search);
    }

    if (style && style !== 'All') {
      countSql += ' AND style = ?';
      dataSql += ' AND style = ?';
      countParams.push(style);
      params.push(style);
    }

    dataSql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const totalRow = await getOne(countSql, countParams);
    const thumbnails = await getAll(dataSql, params);

    res.json({
      thumbnails,
      pagination: {
        total: totalRow ? totalRow.total : 0,
        page,
        limit,
        pages: Math.ceil((totalRow ? totalRow.total : 0) / limit)
      }
    });
  } catch (err) {
    console.error('List thumbnails error:', err);
    res.status(500).json({ error: 'Failed to retrieve thumbnails' });
  }
});

// Get Single Thumbnail
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const thumbnail = await getOne('SELECT * FROM thumbnails WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!thumbnail) {
      return res.status(404).json({ error: 'Thumbnail not found' });
    }

    const projects = await getAll(
      `SELECT p.id, p.name FROM projects p
       JOIN project_thumbnails pt ON pt.project_id = p.id
       WHERE pt.thumbnail_id = ? AND p.user_id = ?`,
      [req.params.id, req.user.id]
    );

    res.json({ thumbnail, projects });
  } catch (err) {
    console.error('Get thumbnail error:', err);
    res.status(500).json({ error: 'Failed to retrieve thumbnail' });
  }
});

// Delete Thumbnail
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const thumbnail = await getOne('SELECT * FROM thumbnails WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!thumbnail) {
      return res.status(404).json({ error: 'Thumbnail not found' });
    }

    // Delete image files from disk if they exist
    if (thumbnail.output_image) {
      const filename = path.basename(thumbnail.output_image);
      const filePath = path.resolve(process.cwd(), 'generated', filename);
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (e) {}
      }
    }

    await runQuery('DELETE FROM thumbnails WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);

    res.json({ message: 'Thumbnail deleted successfully', id: req.params.id });
  } catch (err) {
    console.error('Delete thumbnail error:', err);
    res.status(500).json({ error: 'Failed to delete thumbnail' });
  }
});

// Regenerate from Existing Thumbnail
router.post('/:id/regenerate', requireAuth, async (req, res) => {
  try {
    const existing = await getOne('SELECT * FROM thumbnails WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Thumbnail not found' });
    }

    const hasCredits = await CreditService.hasSufficientCredits(req.user.id, COST_PER_GEN);
    if (!hasCredits) {
      return res.status(402).json({
        error: `Insufficient credits. You need ${COST_PER_GEN} credits to regenerate.`,
        code: 'INSUFFICIENT_CREDITS'
      });
    }

    const deduction = await CreditService.deductCredits(req.user.id, COST_PER_GEN);

    const generationResult = await nanoBananaProvider.generateThumbnail({
      prompt: existing.prompt,
      aspectRatio: existing.aspect_ratio,
      style: existing.style
    });

    const newId = `th_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    await runQuery(
      `INSERT INTO thumbnails (
        id, user_id, prompt, negative_prompt, input_image, output_image,
        aspect_ratio, resolution, style, variations_count, credits_used,
        status, provider, metadata, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [
        newId,
        req.user.id,
        existing.prompt,
        existing.negative_prompt,
        existing.input_image,
        generationResult.imageUrl,
        existing.aspect_ratio,
        existing.resolution,
        existing.style,
        1,
        COST_PER_GEN,
        'completed',
        'nano_banana',
        JSON.stringify(generationResult.metadata)
      ]
    );

    const newThumbnail = await getOne('SELECT * FROM thumbnails WHERE id = ?', [newId]);

    res.status(201).json({
      message: 'Regeneration complete',
      thumbnail: newThumbnail,
      credits: { remaining: deduction.newBalance }
    });
  } catch (err) {
    console.error('Regenerate error:', err);
    res.status(500).json({ error: 'Failed to regenerate thumbnail' });
  }
});

// Download Format Conversion (PNG or JPG)
router.get('/:id/download', requireAuth, async (req, res) => {
  try {
    const thumbnail = await getOne('SELECT * FROM thumbnails WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!thumbnail) {
      return res.status(404).json({ error: 'Thumbnail not found' });
    }

    const format = (req.query.format || 'png').toLowerCase();
    const filename = path.basename(thumbnail.output_image);
    const originalPath = path.resolve(process.cwd(), 'generated', filename);

    if (!fs.existsSync(originalPath)) {
      return res.status(404).json({ error: 'Image file not found on disk' });
    }

    const downloadName = `nanobanana_${thumbnail.id}.${format === 'jpg' || format === 'jpeg' ? 'jpg' : 'png'}`;

    if (format === 'jpg' || format === 'jpeg') {
      const jpgBuffer = await sharp(originalPath).jpeg({ quality: 95 }).toBuffer();
      res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
      res.setHeader('Content-Type', 'image/jpeg');
      return res.send(jpgBuffer);
    } else {
      res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
      res.setHeader('Content-Type', 'image/png');
      return res.sendFile(originalPath);
    }
  } catch (err) {
    console.error('Download error:', err);
    res.status(500).json({ error: 'Failed to download thumbnail' });
  }
});

export default router;
