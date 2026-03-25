# ChatGPT App Setup Guide — Course Companion FTE

## What You'll Need

1. ChatGPT Plus / Team / Enterprise account (required for custom GPTs)
2. Your backend running and accessible via a public URL
3. The files in this `chatgpt_app/` folder

---

## Step 1: Deploy Your Backend (Public URL)

Your GPT cannot access `localhost`. Deploy the backend to get a public URL.

### Option A: Railway (Recommended — Free tier available)
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
cd course-companion-fte/
railway init
railway up

# Get your URL (e.g., https://course-companion-fte.up.railway.app)
railway domain
```

### Option B: Fly.io
```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Deploy
cd course-companion-fte/
fly launch
fly deploy

# Your URL: https://course-companion-fte.fly.dev
```

### Option C: Render
1. Push code to GitHub
2. Go to render.com → New Web Service
3. Connect your GitHub repo
4. Set: Build Command = `uv sync`, Start Command = `uv run uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add env vars from `.env.example`

### Update openapi_manifest.yaml
After deploying, update the server URL in `openapi_manifest.yaml`:
```yaml
servers:
  - url: https://rukhsarmalik-hackathon-4.hf.space.railway.app   # ← change this
    description: Production server
```

---

## Step 2: Create the GPT

1. Go to [chat.openai.com](https://chat.openai.com)
2. Click your profile → **My GPTs** → **Create a GPT**
3. Switch to **Configure** tab (not Create)

---

## Step 3: Fill in GPT Details

| Field | Value |
|-------|-------|
| **Name** | Course Companion FTE |
| **Description** | Your 24/7 tutor for Modern Python with Typing. Learn, quiz, and track progress. |
| **Profile Picture** | Upload a Python logo or leave default |

---

## Step 4: Paste the System Prompt

1. Open `chatgpt_app/gpt_instructions.md`
2. Copy everything between the triple-dashes (`---`)
3. Paste into the **Instructions** field in GPT Configure

---

## Step 5: Add Conversation Starters

Add these in the **Conversation starters** section:
```
Start the course from the beginning
Quiz me on Chapter 1: Introduction to Modern Python
Search for: type hints
Show my progress
What is TypeVar and when should I use it?
```

---

## Step 6: Configure Actions (API Connection)

1. Scroll down to **Actions** → **Create new action**
2. In the schema editor, click **Import from URL** and enter:
   ```
   https://rukhsarmalik-hackathon-4.hf.space/openapi.json
   ```
   OR paste the contents of `openapi_manifest.yaml` directly.
3. For **Authentication**:
   - Select: **None** (the GPT handles auth via JWT in the API calls themselves)
4. For **Privacy Policy URL**, enter:
   ```
   https://rukhsarmalik-hackathon-4.hf.space/privacy
   ```
   Or use the GitHub raw URL of `privacy_policy.md`.

> **Note**: The backend already has a `/docs` endpoint that serves the OpenAPI spec — you can use `https://rukhsarmalik-hackathon-4.hf.space/openapi.json` directly.

---

## Step 7: Test in GPT Preview

In the right panel, test these flows:

### Test 1: Registration
```
User: I'm a new student, my name is Test User, email test@test.com, password test1234
Expected: Calls POST /auth/register, returns welcome message with tier info
```

### Test 2: Free Content
```
User: Start the course from the beginning
Expected: Calls GET /chapters/1, presents Chapter 1 content
```

### Test 3: Premium Block
```
User: Take me to Chapter 4
Expected: Calls GET /chapters/4, gets 403, explains upgrade gracefully
```

### Test 4: Quiz
```
User: Quiz me on Chapter 1
Expected: Calls GET /quizzes/1, asks Question 1 of 5
```

### Test 5: Progress
```
User: Show my progress
Expected: Calls GET /progress/{user_id}/stats, displays stats with badges
```

### Test 6: Search
```
User: Search for type hints
Expected: Calls GET /search?q=type hints, shows results with excerpts
```

---

## Step 8: Publish (Optional)

1. Click **Save** → set visibility to **Only me** (for testing) or **Anyone with link** (for demo)
2. Copy the GPT link to share with hackathon judges

---

## Troubleshooting

### "Action failed" / Connection refused
- Backend not running or URL is localhost — deploy to Railway/Fly first

### "Invalid token" errors
- Check that `SECRET_KEY` in your deployed `.env` matches what was used to generate tokens
- Tokens expire after 24 hours (set in `ACCESS_TOKEN_EXPIRE_MINUTES`)

### GPT not calling the right endpoint
- Check the `operationId` fields in `openapi_manifest.yaml` — they must be unique
- Verify the server URL in the schema matches your deployed URL

### CORS errors
- Add your ChatGPT domain to CORS origins in `app/main.py`:
  ```python
  allow_origins=["https://chat.openai.com", "https://chatgpt.com"]
  ```

---

## Quick Verification Checklist

- [ ] Backend deployed and accessible via public HTTPS URL
- [ ] `GET https://rukhsarmalik-hackathon-4.hf.space/health` returns `{"status": "ok"}`
- [ ] `openapi_manifest.yaml` server URL updated to production URL
- [ ] GPT Instructions pasted from `gpt_instructions.md`
- [ ] Actions schema imported and tested
- [ ] All 6 test flows pass in GPT preview
- [ ] Conversation starters added
- [ ] GPT saved and shareable link copied for submission

---

*Hackathon IV — Panaversity Agent Factory | Phase 1 ChatGPT App*
