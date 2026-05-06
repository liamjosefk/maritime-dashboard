# MarInt — Maritime Intelligence Dashboard

A real-time maritime intelligence dashboard for Port of Vancouver USA.
Built for daily maritime news monitoring, tide data, river levels, and vessel traffic.

---

## Deploy to Netlify (Step-by-Step)

### Step 1 — Create a GitHub account (if you don't have one)
Go to https://github.com and sign up for a free account.

### Step 2 — Create a new GitHub repository
1. Click the **+** button in the top right → **New repository**
2. Name it: `maritime-dashboard`
3. Set it to **Private** (recommended)
4. Click **Create repository**

### Step 3 — Upload these files to GitHub
You have two options:

**Option A — Drag and drop (easiest):**
1. Open your new repository on GitHub
2. Click **uploading an existing file**
3. Drag the entire `maritime-dashboard` folder contents:
   - `index.html`
   - `netlify.toml`
   - `netlify/functions/news.js`
4. Make sure the folder structure is preserved:
   ```
   index.html
   netlify.toml
   netlify/
     functions/
       news.js
   ```
5. Click **Commit changes**

**Option B — GitHub Desktop app:**
1. Download GitHub Desktop from https://desktop.github.com
2. Clone your new repository
3. Copy the files into the local folder
4. Commit and push

### Step 4 — Create a Netlify account
Go to https://netlify.com and sign up for a free account.
You can sign up with your GitHub account for easy connection.

### Step 5 — Connect GitHub to Netlify
1. In Netlify, click **Add new site** → **Import an existing project**
2. Click **Deploy with GitHub**
3. Authorize Netlify to access your GitHub
4. Select your `maritime-dashboard` repository
5. Leave all build settings as default
6. Click **Deploy site**

### Step 6 — Add your Anthropic API key
This is the most important step — without this, the news feed button won't work.

1. In your Netlify site dashboard, go to **Site settings**
2. Click **Environment variables** in the left sidebar
3. Click **Add a variable**
4. Set:
   - **Key:** `ANTHROPIC_API_KEY`
   - **Value:** your Anthropic API key (starts with `sk-ant-...`)
5. Click **Save**
6. Go back to **Deploys** and click **Trigger deploy** → **Deploy site**

### Step 7 — Access your dashboard
Netlify will give you a URL like `https://random-name-123.netlify.app`

You can customize this:
1. Go to **Site settings** → **Domain management**
2. Click **Change site name**
3. Set something like `portvanusa-maritime` → your URL becomes `portvanusa-maritime.netlify.app`

**Bookmark this URL and share it with your team.**

---

## What the Dashboard Does

- **Live PST clock and date**
- **Portland weather** — temperature, humidity, wind speed, visibility (Open-Meteo API, free)
- **Tide data** — Astoria Bar / Columbia River entrance (NOAA API, free, updates hourly)
- **River gauge levels** — Columbia, Snake, and Willamette Rivers (USGS API, free, updates every 15 min)
- **Vessel traffic** — Representative Columbia River system vessel data with links to live AIS tracking
- **RUN MARITIME NEWS FEED button** — Triggers a live search using Claude + web search, returns categorized articles following the NEWS-TODAY.md rules
- **Category status lights** — Green/orange/red indicators for Local, National, and Global coverage
- **Run history log** — Tracks every feed run with timestamps and article counts

---

## Updating the Dashboard

To make changes:
1. Edit the files locally
2. Upload the changed files to GitHub (drag and drop, or GitHub Desktop)
3. Netlify automatically redeploys within ~30 seconds

---

## Cost

- **GitHub:** Free (private repos included)
- **Netlify:** Free tier — includes 125,000 serverless function calls/month (more than enough for daily use)
- **Weather/Tide/River APIs:** Free, no key required
- **Anthropic API:** Pay-per-use — each news feed run costs approximately $0.02–0.05 depending on search depth

---

## Team Access

Share the Netlify URL with anyone who needs access. No login required unless you add password protection in Netlify settings (Site settings → Access control).

To add password protection:
1. Go to **Site settings** → **Access control**
2. Enable **Password protection**
3. Set a password your team can use
