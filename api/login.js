import { makeToken } from '../lib/core.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { name, code } = req.body || {};
  const { TEACHER_CODE, STUDENT_CODE, AUTH_SECRET } = process.env;
  if (!AUTH_SECRET) return res.status(500).json({ error: 'AUTH_SECRET is not set in Vercel.' });
  const role = code && code === TEACHER_CODE ? 'teacher' : code && code === STUDENT_CODE ? 'student' : null;
  if (!name || !role) return res.status(401).json({ error: 'Enter your name and a correct class code.' });
  res.json({ token: makeToken(String(name).slice(0, 40), role), role });
}
