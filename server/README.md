# ClassTech AI — Server

Express + Mongoose + JWT backend for the ClassTech AI frontend.
The frontend works without it (localStorage demo mode); set `VITE_API_URL`
in the frontend to switch on server mode.

## Run locally

```bash
cd server
npm install
cp .env.example .env   # fill in MONGODB_URI + JWT_SECRET
npm run dev            # node --watch index.js, on http://localhost:5000
```

Without a `MONGODB_URI` the server still starts — `/api/health` answers
`{ ok: true, db: "not connected" }` and data routes return 503.

Generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Deploy to Render (free)

1. Push this repo to GitHub.
2. Render dashboard → **New → Web Service** → pick the repo.
3. Settings:
   - **Name:** `classtech-ai-api`
   - **Runtime:** Node
   - **Root Directory:** `server` (if the repo root holds the whole project;
     leave blank if the repo root *is* this folder — adjust paths accordingly)
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance type:** Free
4. **Environment variables:**
   - `MONGODB_URI` — MongoDB Atlas connection string (free M0 cluster)
   - `JWT_SECRET` — long random string (see above)
   - `CORS_ORIGIN` — `https://classtech-ai.vercel.app`
   - `NODE_ENV` — `production`
   - (`PORT` is set by Render automatically — do not set it.)
5. Deploy, then open `https://<your-service>.onrender.com/api/health` —
   it should answer `{ "ok": true, "db": "connected" }`.
6. In the Vercel project (`classtech-ai`), set
   `VITE_API_URL=https://<your-service>.onrender.com` and redeploy.

Note: Render's free tier sleeps after inactivity, so the first request
after a pause can take ~30–60 seconds. The frontend falls back to
local demo mode if the server does not answer.

## API

Auth: `Authorization: Bearer <token>` (JWT, 7 days). Roles are fixed at
signup and can never change. Password hashes are never returned.

| Method | Route | Who | What |
| --- | --- | --- | --- |
| GET | `/api/health` | anyone | `{ ok, db: "connected" \| "not connected" }` |
| POST | `/api/auth/register` | anyone | `{ name, email, password, role }` → `{ token, user }` |
| POST | `/api/auth/login` | anyone | `{ email, password }` → `{ token, user }` |
| GET | `/api/classes` | auth | Teacher: own classes. Student: joined classes |
| POST | `/api/classes` | teacher | `{ name }` → class with auto-generated code |
| POST | `/api/classes/join` | student | `{ code }` → joins the class |
| GET/POST | `/api/plans` | teacher | Lesson plans |
| GET | `/api/quizzes` | auth | Teacher: own. Student: assigned (answers hidden) |
| POST | `/api/quizzes` | teacher | Create + assign to a class |
| GET | `/api/quizzes/:id` | auth | One quiz (answers hidden for students) |
| POST | `/api/quizzes/:id/submit` | student | `{ answers }` → server-scored `{ score, total, perQuestion, weakTopic }` |
| GET | `/api/quizzes/:id/results` | teacher | Per-question % correct + student rows |
| GET/POST | `/api/study-sets` | student | Study sets |
| POST | `/api/tutor` | auth | `{ chapterText, question }` → chapter-grounded answer stub with citation; refuses without chapter text |
| GET | `/api/sync` | auth | The user's collections (classes, quizzes, plans, studySets, attempts) |
| POST | `/api/sync` | auth | Upserts the user's collections by id — how the frontend persists its state |

## Notes

- Mongo `_id`s are strings, so the frontend's local ids (`class-8a`,
  `qz…`) map 1:1 to documents via `/api/sync`.
- `/api/tutor` is a keyword-matching stub that quotes a matching sentence
  from the supplied chapter text. A full Gemini call is optional and not
  required for the endpoint to work.
