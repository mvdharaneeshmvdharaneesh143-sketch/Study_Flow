import { getUser, ask, RULES } from '../lib/core.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!getUser(req)) return res.status(401).json({ error: 'Please log in again.' });
  try {
    const topic = String(req.body.topic || '').slice(0, 500);
    const out = await ask(RULES + '\nDraw a simple labelled study diagram as one SVG with xmlns, viewBox="0 0 800 600", a white background and large dark text. Reply with only the SVG, or NO if the request is not for study.',
      [{ role: 'user', content: topic }], 8000);
    const svg = out.match(/<svg[\s\S]*<\/svg>/)?.[0];
    if (!svg) return res.status(400).json({ error: 'Could not draw that. Try a study topic such as "stages of mitosis".' });
    res.json({ image: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
