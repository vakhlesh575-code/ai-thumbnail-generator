# 🍌 Banana Pro — AI Thumbnail Generator SaaS

[![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=flat-square&logo=node.js)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.21+-000000?style=flat-square&logo=express)](https://expressjs.com)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com)
[![SQLite](https://img.shields.io/badge/SQLite-Local_Fallback-003B57?style=flat-square&logo=sqlite)](https://sqlite.org)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

**Banana Pro** is a full-stack, production-ready AI Thumbnail Generator platform powered by the **Nano Banana AI Engine**. Designed with a modern Sky Blue and Studio White aesthetic, it allows creators, agencies, and YouTubers to generate high-impact, click-worthy 4K thumbnails in seconds.

---

## ✨ Features

- **🎨 Multi-Format AI Generation**: Generate 16:9 (YouTube), 1:1 (Square), 9:16 (Shorts & Reels), and 4:5 (Portrait) thumbnails.
- **⚡ Nano Banana AI Provider Layer**: Pluggable provider abstraction with smart prompt compilation, typo fixing, and multi-paragraph description comprehension.
- **💎 Server-Side Credit Engine**: Transactional credit ledger (3 credits per generation) with initial starter allocations and mock billing checkout simulation.
- **🗂️ Project Campaigns & Folder Organization**: Organize your thumbnail variations into dedicated project folders.
- **🖼️ My Thumbnails Gallery**: Searchable, filterable gallery with instant PNG & JPG downloads and regeneration tools.
- **🔌 Multi-Database Support**: Dual-engine database connector supporting **Supabase PostgreSQL** in cloud production and zero-config **SQLite** locally.
- **🔒 Authentication & Security**: JWT session authentication, bcrypt password hashing, and multipart file validation (PNG, JPG, WEBP).
- **✨ Sky Blue & Studio White UI**: Modern design system with 3D interactive brand monolith and responsive navigation across Desktop, Tablet, and Mobile.

---

## 🏗️ Architecture

```mermaid
graph TD
    Client[Modern Web Frontend<br>SPA / Sky Blue & Studio White] -->|REST API / JSON| Server[Express.js Server]
    
    subgraph Backend Core
        Server --> Auth[Auth Middleware & Session Manager]
        Server --> ThumbnailsRouter[/api/thumbnails]
        Server --> ProjectsRouter[/api/projects]
        Server --> CreditsRouter[/api/credits]
        
        ThumbnailsRouter --> CreditsEngine[Server-Side Credit Engine<br>Atomic Deduct & Refund]
        ThumbnailsRouter --> PromptCompiler[Prompt Builder<br>Full Description Comprehension]
        PromptCompiler --> AIProvider[Nano Banana AI Provider Layer]
    end
    
    AIProvider -->|Live API / Turbo AI| ImageGen[8K Thumbnail Synthesis Engine]
    CreditsEngine --> Database[(Supabase PostgreSQL / SQLite)]
    Server --> Storage[Uploads & Generated Asset Server]
```

---

## 🚀 Quick Start

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/banana-pro-thumbnail-generator.git
cd banana-pro-thumbnail-generator
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here

# (Optional) Custom Nano Banana API Key
NANO_BANANA_API_KEY=
NANO_BANANA_API_ENDPOINT=https://api.nanobanana.ai/v1/generate

# (Optional) Supabase PostgreSQL Connection URI
DATABASE_URL=
```

### 3. Start the Server
```bash
npm start
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🗄️ Supabase Setup (Optional)

To connect this application to Supabase:
1. Create a new project in [Supabase Dashboard](https://supabase.com).
2. Go to **SQL Editor**, open [`supabase_schema.sql`](./supabase_schema.sql), paste the content, and click **Run**.
3. Go to **Project Settings → Database → Connection String (NodeJS / URI)** and copy the connection string.
4. Paste it into your `.env` file:
   ```env
   DATABASE_URL=postgres://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
   ```
   *(Note: Remember to URL-encode special characters like `@` as `%40` and `#` as `%23`)*.

---

## 📂 Project Structure

```
.
├── .env.example            # Environment variable template
├── .gitignore              # Git ignore configuration
├── package.json            # Node.js dependencies & scripts
├── supabase_schema.sql     # Supabase PostgreSQL schema
├── database.sqlite         # Local SQLite fallback database
├── uploads/                # Reference image uploads (tracked with .gitkeep)
├── generated/              # Generated thumbnail outputs (tracked with .gitkeep)
├── server/
│   ├── index.js            # Express server entry point
│   ├── db/                 # Dual database connectors (Supabase & SQLite)
│   ├── middleware/         # JWT authentication middleware
│   ├── routes/             # REST API routes (auth, thumbnails, projects, credits)
│   └── services/
│       ├── ai/             # AI Provider abstraction (NanoBananaProvider, PromptBuilder)
│       ├── credits.js      # Transactional credit service
│       └── storage.js      # Multer file storage & MIME validation
└── public/
    ├── index.html          # Frontend SPA entry point
    ├── css/                # Design tokens & Sky Blue theme styling
    └── js/                 # Modular Vanilla ES client & components
```

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).
