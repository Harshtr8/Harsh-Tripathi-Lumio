# Meeting Notes Summarizer
Full Stack Development Internship Assignment – MangoDesk / Lumio

## Project Overview
This project is a basic full-stack application that demonstrates the assignment requirements:
- Upload or paste a meeting transcript.
- Enter a custom instruction / prompt (e.g., “Summarize in bullet points” or “Highlight only action items”).
- Generate a structured summary using the Groq API.
- Edit the generated summary directly in the UI.
- Share the summary with recipients via email.

The frontend is intentionally simple, as the assignment specifies functionality over design.

## Tech Stack
- Backend: Node.js + Express
- AI Service: Groq Chat Completions API (OpenAI-compatible)
- Email Service: Nodemailer (SMTP – tested with Gmail App Password)
- Frontend: HTML, CSS, Vanilla JavaScript
- Deployment: Render

## How to Run Locally
1. Clone the repo:
   ```bash
   git clone <your-repo-url>
   cd mangodesk-meeting-summarizer
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
   Fill in your own Groq API key + SMTP credentials.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm start
   ```
   Open http://localhost:8080.

## Environment Variables
Your `.env` file should include:

```env
# Groq API
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=llama-3.1-8b-instant

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=youraddress@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM="Meeting Summarizer <youraddress@gmail.com>"
```

## API Endpoints
- POST /api/summarize
  - Input: { transcriptText, prompt }
  - Output: { summary }

- POST /api/send-email
  - Input: { to, subject, html }
  - Output: { ok: true, id: <message-id> }

## Deployment
1. Push repo to GitHub.
2. Create a new Web Service on Render.
   - Runtime: Node 18+
   - Build command: npm install
   - Start command: node server.js
3. Add environment variables in Render → Settings.
4. Deploy and share the public link.
