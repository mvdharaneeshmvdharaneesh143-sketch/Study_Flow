import { getUser, ask, RULES } from '../lib/core.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: 'Please log in again.' });
  try {
    const { messages = [], pdf, mode } = req.body;
    const list = messages.slice(-20).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content).slice(0, 8000),
    }));
    while (list.length && list[0].role !== 'user') list.shift();
    if (!list.length) return res.status(400).json({ error: 'Type a question first.' });
    if (pdf) {
      list[0] = { role: 'user', content: [
        { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdf } },
        { type: 'text', text: list[0].content },
      ] };
    }
    let system = RULES + (user.role === 'teacher'
      ? '\nThe user is a teacher. Help with lesson plans, explanations, question papers and answer keys.'
      : '\nThe user is a student. Teach step by step with simple examples, then ask one short check question. Guide homework instead of only giving answers.')
      + '\nIf a PDF is attached, teach from it, mention page numbers, and say when something is not in it. Reply in the language the user writes in.';
    if (mode === 'video') {
      system += '\nMake a narrated lesson. If the topic is not for study, reply []. Otherwise reply with only a JSON array of 4 to 6 slides: [{"title":"","points":[""],"narration":""}]';
    }
    res.json({ reply: await ask(system, list, mode === 'video' ? 2500 : 1500) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
