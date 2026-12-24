# TypeSprint Advanced

Typing speed website with HTML, CSS, JavaScript, Node.js, and Express. No database installation required.

## Setup
1. Install Node.js 18 or newer.
2. Open this folder in VS Code and open a terminal.
3. Run `npm install`.
4. Run `npm start`.
5. Open `http://localhost:3000`.

## Features
- Random easy, medium, and hard paragraphs (via Node.js endpoint)
- Selectable 30, 60, or 120 second tests
- First-character timer start, pause/resume, reset, new paragraph
- Per-character correct/incorrect highlighting and progress bar
- Live accuracy, mistakes, and speed
- Results at completion with elapsed time
- Recent tests held in browser localStorage
- Public top-10 leaderboard held in `data/scores.json`
- Responsive mobile layout and persistent dark/light theme

## Metrics
- Mistakes: number of positions where current typed character differs from reference. If corrected with backspace, the mistake disappears.
- Accuracy: (correct characters / typed characters) × 100; 100% for empty input.
- WPM: `(correct characters / 5) / (elapsed seconds / 60)`, rounded to a whole number.
- Elapsed time excludes pauses. The test ends when time expires or the full paragraph length is typed.

## Note about the leaderboard
Scores are submitted by the browser, so a user could manipulate requests. The server validates types and ranges but **does not independently verify typing performance**. This is appropriate for a classroom demo, not a competitive public leaderboard. For public production deployment add sessions, server-issued test IDs, rate limiting, authoritative verification, and a transactional database. JSON file storage is designed for a single server instance with a writable disk.

## APIs
- `GET /api/paragraph?difficulty=easy`
- `GET /api/leaderboard`
- `POST /api/scores` with JSON `{ "name":"Student", "wpm":45, "accuracy":95, "mistakes":3, "elapsed":30, "duration":60, "difficulty":"easy" }`

## Project tree
```
typesprint-advanced/
  package.json
  server.js
  public/
    index.html
    styles.css
    app.js
  data/
    scores.json
  README.md
```
