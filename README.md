# ClassTech AI — Teacher & Student AI Assistant

> Class + Technology — AI that makes teaching and learning easier.

One login, two dashboards. A web app (not Android) for Pakistani schools.
Both teachers and students can use it on phone **or** laptop — fully responsive.

## What it does

- **Login / Register** with a role picker (Teacher or Student, role cannot change later),
  English/Urdu language switch with RTL, demo auth stored locally.
- **Teacher:** create a class (class code), 5-step flow Chapter → Specifications →
  Review & edit → Assign → Results. Specifications panel with presets first
  (Board-exam paper, Quick 10-min quiz, Revision test, Custom), then full controls:
  MCQ count 10/25/50/100, difficulty Easy/Medium/Difficult/Mixed, question types,
  focus sub-topic, marks per question, time limit, board, language, custom instruction.
  Generates a lesson plan (objectives, timed activities summing to the period,
  materials, assessment, homework) + quiz with a teacher-only answer key.
  Results: stat cards, weak-question heat strip, student list, Teaching signal
  card, print/export.
- **Student:** 4 tabs Home, Quizzes, Study, Tutor. Join a class with a code,
  take assigned quizzes one question per screen (progress strip, timer, 2 hints,
  autosave), result screen with score ring, right/wrong strip, weak topic and
  fix plan, Practise 5 questions on the weak topic. Study: upload a PDF chapter
  (pdf.js in-browser, max 60 pages) or type a topic / paste text → summary,
  Must Remember points, 10 flashcards, practice quiz. Tutor: chapter-grounded
  doubt chat — answers only from that chapter, with a citation chip, refusal
  for out-of-chapter questions, Explain in Urdu / Give an example buttons.

## Demo accounts (no backend needed)

- Teacher: `teacher@demo.pk` / `demo123`
- Student: `student@demo.pk` / `demo123`
- Or register a new local account. Demo class code: `SCI-4821`

## AI modes

- **Demo mode (default, no key):** high-quality local generator in
  `src/lib/generator.js` — topic-aware templates, and real sentences from
  supplied chapter text for summaries/flashcards. Every result is labelled
  "Demo mode".
- **Gemini mode:** set `VITE_GEMINI_API_KEY` (free at https://aistudio.google.com)
  in `.env` locally or as a Vercel environment variable. Calls
  `gemini-1.5-flash:generateContent` for JSON output and falls back to the
  local generator on any failure. Results are labelled "Gemini".

## Run locally

```bash
npm install
npm run dev
```

## Deploy to Vercel

Import the repo, set project name `classtech-ai`, framework Vite, root directory
`classtech-ai` (if the repo holds more than this app). No build command override
needed (`npm run build`). Optionally set `VITE_GEMINI_API_KEY`.

## Notes for the FYP

- 8-day scope; static frontend, no backend/database in this demo build.
  The data shapes in `src/lib/store.js` match the planned MERN models
  (User, Class, LessonPlan, Quiz, Attempt, StudySet) for the full build.
- PDF extraction and Gemini mode were not live-tested with a real PDF or
  a live API key in the sandbox; the fallback paths are code-level.
