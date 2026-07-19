# RX MED VISION - Premium Counselling & Education Platform

A comprehensive, state-of-the-art medical and engineering counseling guidance platform built on the high-performance full-stack web architectures. Highly secure, optimized, responsive, and completely manageable via an advanced role-based administration suite.

## 🚀 Key Production Goals

- **Performance**: Staggered rendering, modular code-splitting, lazy-loaded components, and auto-fallback loaders.
- **Security**: Strictly defined administrator hierarchies, dynamic credentials updates, zero plain-text password storage, and complete Row Level Security (RLS) enforcement.
- **Client-Side Persistence**: Fully responsive local-cache fallback layer, enabling testing of the full system capabilities with seamless synchronization patterns.
- **No Student Login**: Highly secure gatekeeping. Only vetted administrators (`🔐 Super Admin`, `👨💼 Admin`, `👤 Sub Admin`) possess backend CMS console permissions.

---

## 🛠️ Technology Stack

- **Frontend**: React (v19) + Vite (v6) + TypeScript (Strict mode)
- **Styling**: Tailwind CSS (Utility classes) + Motion (Advanced page transitions and modals)
- **Database**: Supabase PostgreSQL (Extensible relational engine)
- **Auth**: Supabase Auth (Cryptographically-hashed credential system)
- **Storage**: Supabase Storage Buckets (File streaming & secure thumbnails)
- **Icons**: Lucide React

---

## 📂 Project Architecture

```bash
├── /.env.example           # Environment template (Vite prefixes)
├── /supabase-setup.sql     # Database Schema, RLS, triggers & seeding
├── /index.html             # Application entry template
├── /metadata.json          # Platform metadata and frame permission arrays
├── /src
│   ├── /components
│   │   ├── /cards          # PDF & plan display cells
│   │   ├── /forms          # Validation & data submission forms
│   │   └── /layout         # Navigation, Header, Footer, Admin structures
│   ├── /contexts
│   │   └── AuthContext.tsx # Advanced session gatekeeping
│   ├── /pages
│   │   ├── /Admin          # Administrative CMS suite (Dashboard, Settings, etc.)
│   │   ├── About/index.tsx # Platform ethics and story layout
│   │   ├── Contact/index.ts# Student lead generation form
│   │   └── Home/index.tsx  # Dynamic marketing landing page
│   ├── /services
│   │   └── db.ts           # Hybrid database provider (Simulated Local + Supabase Client ready)
│   ├── /types.ts           # Strictly typed TypeScript structural interfaces
│   ├── App.tsx             # Master router, wrappers, and layouts
│   ├── index.css           # Global typography definitions
│   └── main.tsx            # DOM bootstrapping entry point
```

---

## 🔐 Supabase Security & RLS Policy Guide

To guarantee zero unauthorized reads/writes in production, every table enforces strictly defined Postgres Row Level Security policies. Ensure the SQL schema in `supabase-setup.sql` is run within your database manager.

| Table Name | Public Access | Admin Access | Super Admin Access |
| :--- | :--- | :--- | :--- |
| `website_settings` | **SELECT** (Active settings) | **ALL** (Active parameters) | **ALL** (Full Control) |
| `announcements` | **SELECT** (Active tickers) | **ALL** (Edit alerts) | **ALL** (Full Control) |
| `users` | **None** | **SELECT** (Profiles list) | **ALL** (Create/Delete/Disable admins) |
| `pdf_products` | **SELECT** (Only published guides) | **ALL** (CRUD guides) | **ALL** (Full Control) |
| `counselling_plans` | **SELECT** (Only published plans) | **ALL** (CRUD plans) | **ALL** (Full Control) |
| `booking_requests` | **INSERT** (Submit booking form) | **ALL** (Manage status & notes) | **ALL** (Full Control) |
| `contact_messages` | **INSERT** (Submit enquiry form) | **ALL** (Review & reply messages) | **ALL** (Full Control) |
| `admin_activity_logs` | **None** | **INSERT** (Log actions) | **SELECT** (Audit log viewer) |

### 🪣 Storage Bucket Rules

Configure four storage buckets inside Supabase console:
1. `logos` - Public read access. Writes limited to `is_admin`.
2. `hero-images` - Public read access. Writes limited to `is_admin`.
3. `pdf-thumbnails` - Public read access. Writes limited to `is_admin`.
4. `pdf-files` - Private access. Reads require signed transient tokens, preventing direct sharing of PDFs.

---

## ⚙️ Environment Variables

Copy `.env.example` to create `.env.local` (local environment variables):

```env
# Google Gemini API credential for server-side smart grounding
GEMINI_API_KEY="your-gemini-key-here"

# Application hosting URL (Self-reference, OAuth callbacks)
APP_URL="http://localhost:3000"

# Supabase API connection parameters
VITE_SUPABASE_URL="https://YOUR_PROJECT_ID.supabase.co"
VITE_SUPABASE_ANON_KEY="eyJhbGciOi..."
```

---

## 🏃 Local Development Quickstart

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Boot Dev Server**:
   ```bash
   npm run dev
   ```
   The application runs on the default port: `http://localhost:3000`.

3. **Verify Lints & Compilation**:
   ```bash
   npm run lint
   ```
   Ensures absolute type-safety compliance.

---

## ⚡ Deployment & Hosting Instructions

This codebase is 100% pre-configured to build and run seamlessly on modern cloud deployment runtimes like **Vercel** and **Cloud Run**:

1. **Deploying on Vercel**:
   - Push repository to GitHub/GitLab.
   - Import the repository in your Vercel Dashboard.
   - Set the Build Command to: `npm run build`
   - Set the Output Directory to: `dist`
   - Add the necessary Environment Variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `GEMINI_API_KEY`) to Vercel's variable manager.
   - Click **Deploy** - the site will build and serve instantly!

2. **Connecting custom Domain**:
   - Update the `Site URL` parameter inside your Supabase Authentication settings to map your custom domain, ensuring callbacks and secure recovery passwords work perfectly.
