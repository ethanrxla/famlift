# Deploying Community Helper

Goal: a **public URL** a judge can open on their phone. Path: your laptop → GitHub → Vercel.

```
Your laptop --git push--> GitHub repo --auto build--> Vercel --> https://your-app.vercel.app
```

Every time you `git push` to `main`, Vercel builds and deploys again (about a minute).

---

## Before you deploy (1 minute)

```bash
npm run build
```

If this fails on your laptop, it will fail on Vercel too. Fix it here first (it's faster).

---

## Step 1: Put your code on GitHub

1. Go to <https://github.com/new>.
2. Name it `community-helper` (or your team's project name). Choose **Public**.
   Do **not** tick "Add a README" (you already have one).
3. Click **Create repository** and copy the URL it shows (ends in `.git`).
4. In your project folder:

```bash
# If you cloned the starter, point it at YOUR new repo:
git remote set-url origin https://github.com/<you>/community-helper.git
# If you have no remote yet, use this instead:
# git remote add origin https://github.com/<you>/community-helper.git

git add .
git commit -m "Ready to deploy"
git push -u origin main
```

Refresh the GitHub page: your files should be there. Check that **no `.env.local` file** is
listed (it is git-ignored on purpose).

## Step 2: Import into Vercel

1. Go to <https://vercel.com> and **Sign up / Log in with GitHub** (free Hobby plan, no card).
2. Click **Add New… → Project**.
3. Find your repo and click **Import**. (Don't see it? Click **Adjust GitHub App Permissions**
   and give Vercel access to the repo.)
4. **Framework Preset** should say **Next.js** (detected automatically). Leave build settings
   as they are.

## Step 3: Add environment variables

Still on the import screen, open **Environment Variables** and add:

| Name | Example value | What it does |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | `Community Helper` | App name shown in the footer |
| `SUPPORT_CONTACT` | `help@example.org` | Contact shown in the footer |

Both are optional: the app has sensible defaults. They're here to practise the pattern you'll
use for real secrets (like an AI API key) later.

> `NEXT_PUBLIC_` variables are baked into the page **at build time** and are visible to anyone.
> Never put a secret in a `NEXT_PUBLIC_` variable. Secrets go in plain names (like
> `SUPPORT_CONTACT` or `OPENAI_API_KEY`) and are read only on the server.

Click **Deploy**.

## Step 4: Read the build log

While it builds, watch the log: **install** (`npm install`) → **build** (`next build`) →
**deploy**. Green tick = live. Click **Visit** (or the domain under the screenshot).

## Step 5: Test the live URL

- Ask 3 real questions (e.g. "I need food for my kids", "job training", "dentist").
- Check the footer shows your app name and contact.
- Open it on your phone, and in an incognito window.
- Paste the URL in the Zoom chat with your team name. 🎉

## Changing things after deploy

- **Code change:** commit and `git push`. Vercel redeploys automatically.
- **Env var change:** Vercel → your project → **Settings → Environment Variables** → edit →
  then **Deployments → ⋯ on the latest → Redeploy**. Env vars only apply to *new* builds.

---

## Troubleshooting

When a deploy fails, **read the build log**: it tells you exactly what's wrong. Scroll to the
first red line. Then paste it into your AI tool:
*"My Vercel build failed with this log. What's the cause and how do I fix it?"*

### `Module not found: Can't resolve 'some-package'`

**Cause:** your code imports a package that isn't in `package.json` (you installed it
globally, or forgot to commit `package.json` / `package-lock.json`), or the import path has
the wrong spelling or **wrong capital letters** (Mac/Windows forgive `./Lib/retrieve`, Vercel's
Linux servers don't).

**Fix:**
```bash
npm install some-package
git add package.json package-lock.json
git commit -m "Add missing package"
git push
```
For a local file, check the path and capitalisation match the real file exactly.

### Build failed: type errors or lint errors

Example: `Type error: Property 'nme' does not exist on type 'Service'`.

**Cause:** TypeScript or ESLint found a mistake. `next build` stops on type errors even when
`npm run dev` seemed fine.

**Fix:** run `npm run build` on your laptop, fix each error it lists (file and line are in
the message), then commit and push. Don't switch off type checking to "make it pass".

### Works locally, broken or blank on Vercel (missing env var)

**Cause:** your `.env.local` file is not on GitHub (on purpose), so Vercel doesn't have those
values. A hardcoded `http://localhost:3000` URL in your code causes the same symptom.

**Fix:**
1. Vercel → project → **Settings → Environment Variables** → add each variable from your
   `.env.example`.
2. **Redeploy** (Deployments → ⋯ → Redeploy). Env vars don't apply to old builds.
3. Call your own API with a relative path (`fetch("/api/ask")`), never `localhost`.

### 404 on the API route (`/api/ask` not found)

**Cause:** the file is in the wrong place or has the wrong name. In the App Router the route
must be exactly **`app/api/ask/route.ts`** (folder `ask`, file `route.ts`, lowercase).
`app/api/ask.ts`, `app/api/ask/Route.ts` or `pages/api/...` mixed in will 404.

**Fix:** check the path, and that it exports a function named `POST` (all caps):
```ts
export async function POST(request: Request) { ... }
```
Calling it with the wrong method (e.g. opening `/api/ask` in the browser = GET) returns
**405**, not 404. That's normal: the app sends a POST.

### Other quick ones

- **"No Next.js version detected"**: your project is in a sub-folder. Vercel → Settings →
  General → **Root Directory** → pick the folder that has `package.json`.
- **Node version error**: Vercel → Settings → General → **Node.js Version** → 20.x or newer.
- **Old version still showing**: hard refresh (Ctrl/Cmd+Shift+R), and check that the latest
  commit is listed on the Deployments page.

---

## Backup hosts (if Vercel is down or slow)

Both have free tiers and connect to the same GitHub repo.

### Render (good for full apps; free tier sleeps when idle)

1. <https://render.com> → sign in with GitHub → **New → Web Service** → pick your repo.
2. **Runtime:** Node. **Build command:** `npm install && npm run build`.
   **Start command:** `npm run start`.
3. **Instance type:** Free. Add the same environment variables. **Create Web Service.**
4. Free services **sleep after ~15 minutes** idle. Open the URL 5 minutes before your demo
   to wake it up (first load can take ~30-60 seconds).

### Netlify

1. <https://app.netlify.com> → sign in with GitHub → **Add new site → Import an existing
   project** → pick your repo.
2. Netlify detects Next.js and sets the build command (`npm run build`) automatically.
   API routes run as Netlify Functions, no changes needed.
3. Add the environment variables under **Site configuration → Environment variables**,
   then **Deploy**.

### Last resort: run it locally

`npm run build && npm run start`, then demo from `http://localhost:3000` and show your
backup video / screenshots for the "it's live" part.
