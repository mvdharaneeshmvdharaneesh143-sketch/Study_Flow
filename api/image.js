import { getUser, ask, RULES } from '../lib/core.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!getUser(req)) return res.status(401).json({ error: 'Please log in again.' });
  try {
    const topic = String(req.body.topic || '').slice(0, 500);
    const check = await ask(RULES + '\nDecide if this image request is a safe learning diagram. Reply only YES or NO.',
      [{ role: 'user', content: topic }], 1000);
    if (!check.trim().toUpperCase().startsWith('YES')) {
      return res.status(400).json({ error: 'Images are only for study topics, for example "parts of a plant cell".' });
    }
    const r = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.IMAGE_MODEL || 'gpt-image-2.6-flare',
        prompt: `Clear, accurate, labelled educational diagram for students: ${topic}`,
        size: '1024x1024', quality: 'medium', output_format: 'jpeg',
      }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error?.message || 'Image request failed');
    res.json({ image: `data:image/jpeg;base64,${data.data[0].b64_json}` });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
