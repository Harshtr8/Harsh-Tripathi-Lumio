const fileInput = document.getElementById('fileInput');
const rawText = document.getElementById('rawText');
const promptEl = document.getElementById('prompt');
const summarizeBtn = document.getElementById('summarizeBtn');
const loading = document.getElementById('loading');
const summaryEl = document.getElementById('summary');
const emailsEl = document.getElementById('emails');
const subjectEl = document.getElementById('subject');
const sendBtn = document.getElementById('sendBtn');
const sendStatus = document.getElementById('sendStatus');

fileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const text = await file.text();
  rawText.value = text;
});

summarizeBtn.addEventListener('click', async () => {
  const transcriptText = rawText.value.trim();
  const prompt = promptEl.value.trim();
  if (!transcriptText || !prompt) {
    alert('Please provide transcript text and a prompt.');
    return;
  }
  loading.classList.remove('hidden');
  summaryEl.value = '';
  try {
    const res = await fetch('/api/summarize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcriptText, prompt })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to summarize');
    summaryEl.value = data.summary || '';
  } catch (err) {
    alert(err.message);
  } finally {
    loading.classList.add('hidden');
  }
});

sendBtn.addEventListener('click', async () => {
  const to = emailsEl.value.trim();
  const subject = subjectEl.value.trim() || 'Meeting Summary';
  const html = summaryEl.value.trim().replace(/\n/g, '<br/>') || '';
  if (!to || !html) {
    alert('Please enter recipient emails and generate a summary first.');
    return;
  }
  sendStatus.textContent = 'Sending...';
  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, html })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Send failed');
    sendStatus.textContent = 'Email sent ✅';
  } catch (err) {
    sendStatus.textContent = 'Error: ' + err.message;
  }
});
