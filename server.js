import express from 'express';
import admin from 'firebase-admin';
import path from 'path';
import cors from 'cors';
import fetch from 'node-fetch';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: 'https://palgiaguard-default-rtdb.firebaseio.com',
});

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(process.cwd(), 'public')));

// Log all incoming requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(process.cwd(), 'public', 'about.html'));
});

// Save user data to Firebase Realtime Database
app.post('/api/users', async (req, res) => {
  try {
    const { uid, username, email, role, institutionName } = req.body;
    console.log('POST /api/users:', req.body);

    if (!uid) {
      console.warn('UID missing in /api/users request');
      return res.status(400).json({ error: 'UID is required' });
    }

    await admin.database().ref(`users/${uid}`).set({
      username: username || 'N/A',
      email: email || 'N/A',
      role: role || 'N/A',
      institutionName: institutionName || 'N/A',
    });

    console.log(`User data saved for UID: ${uid}`);
    res.json({ message: 'User data saved successfully' });
  } catch (err) {
    console.error('Error in /api/users:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Proxy plagiarism scan requests
app.post('/api/scan', async (req, res) => {
  try {
    console.log('POST /api/scan:', req.body);

    const { text, file, website, excluded_sources, language, country } = req.body;

    if ((!text || text.trim() === '') && (!file || file.trim() === '')) {
      console.warn('No text or file provided for plagiarism scan');
      return res.status(400).json({ error: 'Text or file content is required for scanning.' });
    }

    const apiResponse = await fetch('https://api.gowinston.ai/v2/plagiarism', {
      method: 'POST',
      headers: {
        "Authorization": "Bearer ZpgU1rIch8v67zOkntkITjCmP835AZbwsknBKRwy9838cdb9", // Replace with your token
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: text || "",
        file: file || "",
        website: website || "",
        excluded_sources: excluded_sources || [],
        language: "en",
        country: "us",
      }),
    });

    console.log('Plagiarism API response status:', apiResponse.status);

    if (!apiResponse.ok) {
      const errorData = await apiResponse.json().catch(() => ({}));
      console.error('Plagiarism API error:', errorData);
      return res.status(apiResponse.status).json({ error: errorData.message || 'Error from plagiarism API' });
    }

    const data = await apiResponse.json();
    console.log('Plagiarism API response data:', data);

    res.json(data);
  } catch (err) {
    console.error('Error in /api/scan:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

// Optional: keep server alive with heartbeat log
setInterval(() => {
  console.log(`Server alive: ${new Date().toISOString()}`);
}, 30000);
