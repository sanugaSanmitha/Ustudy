import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============ SUPABASE SETUP ============
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const BUCKET_NAME = 'files'; // Your Supabase bucket name

// ============ MIDDLEWARE ============
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Store files in memory temporarily before uploading to Supabase
const upload = multer({ storage: multer.memoryStorage() });

// ============ API ENDPOINTS ============

// 1. UPLOAD FILE → Supabase Storage
app.post('/api/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const { originalname, buffer, mimetype } = req.file;

  // Upload to Supabase Storage
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(originalname, buffer, {
      contentType: mimetype,
      upsert: true // Overwrite if file exists
    });

  if (error) {
    console.error('Supabase upload error:', error);
    return res.status(500).json({ error: 'Upload failed: ' + error.message });
  }

  res.json({
    message: 'File uploaded successfully',
    filename: originalname,
    size: req.file.size
  });
});

// 2. LIST ALL FILES from Supabase
app.get('/api/files', async (req, res) => {
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .list('', {
      sortBy: { column: 'created_at', order: 'desc' }
    });

  if (error) {
    console.error('Supabase list error:', error);
    return res.status(500).json({ error: 'Failed to list files' });
  }

  // Format file data
  const files = data
    .filter(f => f.name !== '.emptyFolderPlaceholder') // skip placeholder
    .map(file => ({
      name: file.name,
      size: file.metadata?.size || 0,
      sizeFormatted: formatFileSize(file.metadata?.size || 0),
      type: file.metadata?.mimetype || 'unknown',
      created: file.created_at
    }));

  res.json(files);
});

// 3. GET PUBLIC DOWNLOAD URL
app.get('/api/download/:filename', async (req, res) => {
  const filename = req.params.filename;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(filename, 60); // URL valid for 60 seconds

  if (error) {
    return res.status(404).json({ error: 'File not found' });
  }

  res.json({ url: data.signedUrl });
});

// 4. DELETE FILE from Supabase
app.delete('/api/delete/:filename', async (req, res) => {
  const filename = req.params.filename;

  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filename]);

  if (error) {
    console.error('Supabase delete error:', error);
    return res.status(500).json({ error: 'Failed to delete file' });
  }

  res.json({ message: 'File deleted successfully', filename });
});

// ============ UTILITIES ============
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log(`☁️  Connected to Supabase bucket: ${BUCKET_NAME}`);
});
