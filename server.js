
import express from 'express';
import multer from 'multer';
import fetch from 'node-fetch';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Health check
app.get('/health', (req, res) => res.json({ ok: true }));

// POST /api/summarize — body: { transcriptText, prompt }
app.post('/api/summarize', async (req, res) => {
  try {
    const { transcriptText, prompt } = req.body;
    if (!transcriptText || !prompt) {
      return res.status(400).json({ error: 'transcriptText and prompt are required' });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Server missing GROQ_API_KEY' });
    }

    // Groq uses OpenAI-compatible chat completions endpoint.
    // See: https://console.groq.com/docs/quickstart
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
        temperature: 0.2,
        messages: [
          { role: 'system', content: 'You are a concise assistant that rewrites meeting transcripts into clean, structured, editable summaries. Prefer bullet points, action items, owners, and deadlines when requested.' },
          { role: 'user', content: `TRANSCRIPT:\n${transcriptText}\n\nINSTRUCTION:\n${prompt}\n\nReturn only the summary, no preamble.` }
        ]
      })
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: `Groq API error: ${text}` });
    }
    const data = await response.json();
    const summary = data.choices?.[0]?.message?.content?.trim() || '';

    return res.json({ summary });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/send-email — body: { to, subject, html }
app.post('/api/send-email', async (req, res) => {
  try {
    const { to, subject, html } = req.body;
    if (!to || !subject || !html) {
      return res.status(400).json({ error: 'to, subject, html are required' });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      html
    });

    return res.json({ ok: true, id: info.messageId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Email send failed' });
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
