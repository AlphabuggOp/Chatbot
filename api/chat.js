/**
 * Vercel serverless endpoint for CodeLab.
 * API keys are accepted per request from the session-only app UI and are not stored.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message = '', apiKey = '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', model = 'gpt-4.1-mini' } = req.body || {};
    if (!message.trim()) return res.status(400).json({ error: 'A prompt is required' });
    if (!apiKey.trim()) return res.status(400).json({ error: 'An OpenAI API key is required. Add one in Agent Settings.' });

    const instructions = `You are CodeLab, an expert frontend engineer. Build a small, beautiful, self-contained browser project from the user's request. Return ONLY valid JSON with this shape: {"reply":"short friendly summary","files":{"index.html":"...","style.css":"...","app.js":"..."}}. Include index.html and use relative local assets only. Do not use markdown fences. Keep each file concise, functional, responsive, and safe to render inside an iframe.`;
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey.trim()}`
      },
      body: JSON.stringify({ model, instructions, input: message, temperature: 0.7 })
    });

    const payload = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: payload?.error?.message || `OpenAI request failed (${response.status})`
      });
    }

    const output = payload.output_text || payload.output?.flatMap(item => item.content || []).map(item => item.text || '').join('');
    const project = JSON.parse(output.trim().replace(/^```json\s*/i, '').replace(/\s*```$/, ''));
    if (!project.files?.['index.html']) throw new Error('The agent did not return a valid project');
    return res.status(200).json({ ...project, provider: 'openai' });
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Unable to build project' });
  }
}
