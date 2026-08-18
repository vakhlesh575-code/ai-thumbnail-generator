import express from 'express';
import crypto from 'crypto';
import { requireAuth } from '../middleware/auth.js';
import { getOne, getAll, runQuery } from '../db/index.js';

const router = express.Router();

// List Projects with Thumbnail Counts and Latest Preview
router.get('/', requireAuth, async (req, res) => {
  try {
    const projects = await getAll(
      `SELECT p.id, p.name, p.description, p.created_at, p.updated_at,
              COUNT(pt.thumbnail_id) as thumbnail_count,
              (SELECT t.output_image FROM thumbnails t 
               JOIN project_thumbnails pt2 ON pt2.thumbnail_id = t.id 
               WHERE pt2.project_id = p.id ORDER BY pt2.added_at DESC LIMIT 1) as cover_image
       FROM projects p
       LEFT JOIN project_thumbnails pt ON pt.project_id = p.id
       WHERE p.user_id = ?
       GROUP BY p.id
       ORDER BY p.updated_at DESC`,
      [req.user.id]
    );

    res.json({ projects });
  } catch (err) {
    console.error('List projects error:', err);
    res.status(500).json({ error: 'Failed to retrieve projects' });
  }
});

// Create Project
router.post('/', requireAuth, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Project name is required' });
    }

    const projectId = `proj_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;

    await runQuery(
      'INSERT INTO projects (id, user_id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
      [projectId, req.user.id, name.trim(), description ? description.trim() : null]
    );

    const newProject = await getOne('SELECT * FROM projects WHERE id = ?', [projectId]);
    res.status(201).json({ message: 'Project created successfully', project: newProject });
  } catch (err) {
    console.error('Create project error:', err);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// Get Project Details and Thumbnails
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const project = await getOne('SELECT * FROM projects WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const thumbnails = await getAll(
      `SELECT t.*, pt.added_at FROM thumbnails t
       JOIN project_thumbnails pt ON pt.thumbnail_id = t.id
       WHERE pt.project_id = ? AND t.user_id = ?
       ORDER BY pt.added_at DESC`,
      [req.params.id, req.user.id]
    );

    res.json({ project, thumbnails });
  } catch (err) {
    console.error('Get project error:', err);
    res.status(500).json({ error: 'Failed to retrieve project' });
  }
});

// Rename / Update Project
router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const { name, description } = req.body;
    const project = await getOne('SELECT * FROM projects WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const updatedName = name !== undefined ? name.trim() : project.name;
    const updatedDesc = description !== undefined ? description : project.description;

    await runQuery(
      'UPDATE projects SET name = ?, description = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
      [updatedName, updatedDesc, req.params.id, req.user.id]
    );

    const updated = await getOne('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Project updated successfully', project: updated });
  } catch (err) {
    console.error('Update project error:', err);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

// Delete Project
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const project = await getOne('SELECT * FROM projects WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await runQuery('DELETE FROM projects WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    console.error('Delete project error:', err);
    res.status(500).json({ error: 'Failed to delete project' });
  }
});

// Add Thumbnail to Project
router.post('/:id/add-thumbnail', requireAuth, async (req, res) => {
  try {
    const { thumbnailId } = req.body;
    const project = await getOne('SELECT id FROM projects WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const thumbnail = await getOne('SELECT id FROM thumbnails WHERE id = ? AND user_id = ?', [thumbnailId, req.user.id]);
    if (!thumbnail) return res.status(404).json({ error: 'Thumbnail not found' });

    await runQuery(
      'INSERT OR IGNORE INTO project_thumbnails (project_id, thumbnail_id) VALUES (?, ?)',
      [req.params.id, thumbnailId]
    );

    res.json({ message: 'Thumbnail added to project' });
  } catch (err) {
    console.error('Add thumbnail to project error:', err);
    res.status(500).json({ error: 'Failed to add thumbnail to project' });
  }
});

// Remove Thumbnail from Project
router.post('/:id/remove-thumbnail', requireAuth, async (req, res) => {
  try {
    const { thumbnailId } = req.body;
    await runQuery(
      'DELETE FROM project_thumbnails WHERE project_id = ? AND thumbnail_id = ?',
      [req.params.id, thumbnailId]
    );
    res.json({ message: 'Thumbnail removed from project' });
  } catch (err) {
    console.error('Remove thumbnail error:', err);
    res.status(500).json({ error: 'Failed to remove thumbnail' });
  }
});

export default router;
