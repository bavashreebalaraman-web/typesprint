'use strict';
const express = require('express');
const path = require('node:path');
const fs = require('node:fs/promises');
const crypto = require('node:crypto');
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const dbFile = path.join(__dirname, 'data', 'scores.json');

const paragraphs = {
  easy: [
    'Small steps every day can build a strong habit. Practice with patience and enjoy the progress you make.',
    'A bright morning brings fresh ideas. Open the window and take a moment to plan your day with care.',
    'Learning to type well takes time. Focus on accuracy first, and your speed will improve with practice.'
  ],
  medium: [
    'Creative projects grow through experimentation, feedback, and repetition. A simple idea becomes valuable when you refine its details.',
    'A reliable developer tests assumptions, writes readable code, and learns from mistakes. Consistent practice makes difficult problems easier to solve.',
    'Digital tools help people connect across long distances. Thoughtful design makes these tools welcoming, efficient, and easier to understand.'
  ],
  hard: [
    'Precision matters: verify each input, question every assumption, and document unexpected results. Even a 1% improvement can reveal a useful pattern!',
    'On Tuesday, the team reviewed 3 prototypes; only one met the 98% target. Their next challenge was to balance cost, clarity, and reliability.',
    'Efficient systems require careful trade-offs: performance vs. simplicity, flexibility vs. consistency, and speed vs. maintainability. Test before release!'
  ]
};

app.disable('x-powered-by');
app.use(express.json({ limit: '8kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/paragraph', (req, res) => {
  const difficulty = String(req.query.difficulty || 'easy');
  if (!Object.hasOwn(paragraphs, difficulty)) return res.status(400).json({ error: 'Invalid difficulty' });
  const list = paragraphs[difficulty];
  res.json({ paragraph: list[crypto.randomInt(list.length)], difficulty });
});

async function readScores() {
  try {
    const parsed = JSON.parse(await fs.readFile(dbFile, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

// Serialize writes so simultaneous submissions do not overwrite one another.
let writes = Promise.resolve();
const queueSave = (score) => {
  const action = writes.catch(() => {}).then(async () => {
    const scores = await readScores();
    scores.push(score);
    await fs.mkdir(path.dirname(dbFile), { recursive: true });
    await fs.writeFile(dbFile, JSON.stringify(scores.slice(-1000), null, 2), 'utf8');
  });
  writes = action;
  return action;
};

app.get('/api/leaderboard', async (req, res) => {
  try {
    await writes;
    const scores = await readScores();
    const sorted = scores.sort((a, b) => b.wpm - a.wpm || b.accuracy - a.accuracy || a.elapsed - b.elapsed);
    res.json(sorted.slice(0, 10));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to load leaderboard' });
  }
});

app.post('/api/scores', async (req, res) => {
  const { name, wpm, accuracy, mistakes, elapsed, duration, difficulty } = req.body || {};
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const valid = cleanName.length >= 1 && cleanName.length <= 24 && /^[\p{L}\p{N} _.-]+$/u.test(cleanName)
    && Number.isInteger(wpm) && wpm >= 0 && wpm <= 500
    && Number.isFinite(accuracy) && accuracy >= 0 && accuracy <= 100
    && Number.isInteger(mistakes) && mistakes >= 0 && mistakes <= 2000
    && Number.isFinite(elapsed) && elapsed > 0 && elapsed <= duration + 1
    && [30, 60, 120].includes(duration) && Object.hasOwn(paragraphs, difficulty);
  if (!valid) return res.status(400).json({ error: 'Invalid score data' });
  const score = {
    id: crypto.randomUUID(), name: cleanName, wpm,
    accuracy: Math.round(accuracy * 100) / 100,
    mistakes, elapsed: Math.round(elapsed * 10) / 10,
    duration, difficulty, date: new Date().toISOString()
  };
  try {
    await queueSave(score);
    res.status(201).json({ message: 'Score saved', score });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to save score' });
  }
});

app.use('/api', (req, res) => res.status(404).json({ error: 'API endpoint not found' }));
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && 'body' in err) return res.status(400).json({ error: 'Invalid JSON' });
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});
app.listen(PORT, () => console.log(`TypeSprint running at http://localhost:${PORT}`));
