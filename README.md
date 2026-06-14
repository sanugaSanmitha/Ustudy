# ☁️ Cloud File Manager (Supabase + Node.js)

Upload, download, and delete files stored **permanently** in Supabase cloud storage.
Anyone with the link can use it.

---

## 🛠️ Setup (10 minutes total)

### PART 1 — Create Supabase Project (3 min)

1. Go to https://supabase.com and click **"Start your project"**
2. Sign up (free) and create a **New Project**
   - Choose a name: `file-manager`
   - Set a database password (save it)
   - Choose the region closest to you
   - Click **"Create new project"** and wait ~2 minutes

3. Create a **Storage Bucket**:
   - In the left sidebar → click **"Storage"**
   - Click **"New bucket"**
   - Name: `files`
   - Check ✅ **"Public bucket"**
   - Click **"Create bucket"**

4. Get your **API Keys**:
   - In the left sidebar → click **"Settings"** → **"API"**
   - Copy these two values:
     - **Project URL** (looks like `https://xxxxx.supabase.co`)
     - **service_role key** (under "Project API keys" — click the eye icon)

---

### PART 2 — Set Up Project Locally (2 min)

1. Download all project files into a folder called `file-manager`

2. Create a `.env` file in the folder (copy from `.env.example`):
   ```
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_SERVICE_KEY=your-service-role-key-here
   ```
   ⚠️ Replace with YOUR actual values from Step 4 above

3. Install dependencies and run:
   ```bash
   npm install
   npm start
   ```

4. Open http://localhost:3000 — it should work! ✅

---

### PART 3 — Deploy to Render (5 min)

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/file-manager.git
   git push -u origin main
   ```

2. **Deploy on Render:**
   - Go to https://render.com → Sign up with GitHub
   - Click **"New +"** → **"Web Service"**
   - Select your `file-manager` repository
   - Fill in:
     | Field | Value |
     |-------|-------|
     | Environment | Node |
     | Build Command | `npm install` |
     | Start Command | `node server.js` |
     | Plan | Free |
   
3. **Add Environment Variables in Render:**
   - Before clicking Deploy, scroll to **"Environment Variables"**
   - Add these two:
     | Key | Value |
     |-----|-------|
     | `SUPABASE_URL` | `https://your-project-id.supabase.co` |
     | `SUPABASE_SERVICE_KEY` | `your-service-role-key` |
   
4. Click **"Deploy"** — wait 2-3 minutes

5. You get a live URL like:
   ```
   https://file-manager-xxxxx.onrender.com
   ```

   **Share this link with anyone — files go to Supabase cloud! 🎉**

---

## ✅ Free Tier Limits

| Service | Limit |
|---------|-------|
| Supabase Storage | **1 GB free** |
| Supabase Bandwidth | **2 GB/month** |
| Render (hosting) | **Free forever** |
| File persistence | **Permanent ✅** |

---

## 📁 Project Structure

```
file-manager/
├── server.js          # Express backend → talks to Supabase
├── package.json       # Dependencies
├── .env               # Your secret keys (never commit this!)
├── .env.example       # Template for .env
├── .gitignore         # Hides .env and node_modules
└── public/
    └── index.html     # Frontend (upload/download/delete UI)
```

---

## 🔗 API Endpoints

| Method | Endpoint | What it does |
|--------|----------|-------------|
| POST | `/api/upload` | Upload file to Supabase |
| GET | `/api/files` | List all files |
| GET | `/api/download/:filename` | Get download URL |
| DELETE | `/api/delete/:filename` | Delete file |

---

## 🐛 Troubleshooting

**"Invalid API key"** → Check your `.env` file has the correct `SUPABASE_SERVICE_KEY`

**"Bucket not found"** → Make sure you created a bucket named exactly `files` in Supabase

**"Upload failed"** → Check the bucket is set to Public in Supabase → Storage settings

**Files not showing** → Check Supabase → Storage → `files` bucket to confirm files are there
