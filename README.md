# Community Helper

A tiny "ask a question, get useful help" app for the **Intellibus × JAMDEV** workshop
*Rapid Prototyping: Building and Hosting Solutions That Win* (National AI Hackathon 2027).

You type a question like *"I need food for my kids"*. The app searches a small list of
community services and shows the best matches with a friendly answer.

- **Front end:** `app/page.tsx` (React, Next.js App Router)
- **Back end:** `app/api/ask/route.ts` (a POST API route)
- **Data:** `data/services.json` (20 **fictional** community services)
- **Smart feature:** `lib/retrieve.ts` finds the best matches. This is the **R in RAG**
  (Retrieval-Augmented Generation). There is no AI API key and no paid service.

> All services, phone numbers and emails in `data/services.json` are made up for the
> workshop. Phone numbers use the fictional 555-01xx range and emails use `example.org`.

## Option A: run it on your computer

You need **Node.js 20.9 or newer** (`node -v` to check) and **Git**.

```bash
git clone <starter-repo-url> community-helper
cd community-helper
npm install
npm run dev
```

Open <http://localhost:3000>. Edit `app/page.tsx`, save, and the page updates.

## Option B: nothing installed? Use GitHub Codespaces

1. Open the repo on GitHub.
2. Click **Code → Codespaces → Create codespace on main**.
3. Wait for it to load. It runs `npm install` for you.
4. In the terminal at the bottom, run `npm run dev`.
5. Click **Open in Browser** when the pop-up for port 3000 appears.

Codespaces is free for personal GitHub accounts (with a monthly hours limit).
Stop the codespace when you're done.

## Folder tour

```
app/
  layout.tsx        the HTML wrapper around every page
  page.tsx          the page you see (front end)
  globals.css       styles
  api/              back-end routes go here (we add api/ask/route.ts in the live build)
data/
  services.json     our knowledge base (swap this for your own problem!)
lib/                reusable logic (we add retrieve.ts in the live build)
```

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app locally with live reload |
| `npm run build` | Build for production. **Run this before you deploy**: it catches the same errors Vercel will |
| `npm run start` | Run the production build locally |
| `npm run lint` | Check the code for common mistakes |

## Workshop checkpoints

If the live build gets ahead of you, jump to a finished step:

```bash
git checkout checkpoint-1-ui         # question box + Ask button
git checkout checkpoint-2-api        # front end talks to the API route
git checkout checkpoint-3-retrieval  # real search over services.json
git checkout checkpoint-4-errors     # validation + friendly errors
git checkout final                   # footer with env vars, mobile polish
```

## Make it yours (Team Mission 3)

1. Replace `data/services.json` with 15+ entries about **your** problem. Keep the same
   fields: `id`, `name`, `category`, `description`, `tags`, `hours`, `location`, `contact`.
2. Change the title, tagline and placeholder text in `app/page.tsx`.
3. Test 3 questions your user would really ask. Commit.

## Environment variables

Copy the example file and edit it (`.env.local` is git-ignored, so it never reaches GitHub):

```bash
cp .env.example .env.local
```

| Name | Default | Where it shows |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | `Community Helper` | Page title, header and footer (public, built into the page) |
| `SUPPORT_CONTACT` | `help@example.org` | Footer (read on the server only) |

Restart `npm run dev` after changing `.env.local`. On Vercel, set them under
**Settings → Environment Variables** and redeploy.

## Deploy

See [DEPLOY.md](DEPLOY.md) for GitHub → Vercel steps and troubleshooting.
