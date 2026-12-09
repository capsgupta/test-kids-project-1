# Math Discovery: a Socratic math tutor

A small web app for a parent and a 7th grader.

1. **Parent Corner** (`/`): the parent types a math concept, such as "ratios and proportions" or "why dividing by a fraction flips it". They can add the student's name and notes ("nervous about word problems, loves soccer"). Claude writes a private teaching plan with prerequisite checks, a discovery path, likely misconceptions and a mastery check. Then the app gives the parent a lesson link.
2. **Lesson** (`/learn.html?id=…`): the student chats with an owl tutor 🦉. The tutor teaches only with the Socratic method. It asks one short question at a time and never lectures or hands over the answer. It uses everyday examples and lets her find her own mistakes. Each lesson also has:
   - **💡 I'm stuck**: the tutor gives a smaller question or simpler example, not the answer.
   - **✨ I think I get it!**: the tutor asks her to explain the idea or solve a new problem.
   - A row of math symbol buttons (× ÷ − ² √ π …).
   - A celebration once she has shown mastery.
3. The parent can **review** each conversation and the teaching plan later from the Parent Corner.

## Run it

Requires Node 20+.

```bash
npm install
```

You need Anthropic API credentials. Either sign in with your Claude Console account:

```bash
ant auth login
```

or set an API key from https://platform.claude.com:

```bash
export ANTHROPIC_API_KEY=sk-ant-...
```

Then start the app:

```bash
npm start
```

Open http://localhost:3000. To use it from her tablet or laptop on the same Wi-Fi, open `http://<your-computer's-IP>:3000/learn.html?id=…`.

**Try it without an API key:** `npm run mock` starts the app with canned tutor replies, so you can click through the UI.

## Run it in the cloud (GitHub Codespaces)

1. On the repo's GitHub page, switch to this branch, then click **Code → Codespaces → Create codespace**.
2. When the terminal at the bottom is ready, run `npm start` (or `npm run mock` if you have no API key).
3. A browser tab opens with the app. To open it on another device, right-click port 3000 in the **Ports** tab and choose **Port Visibility → Public**, then share that URL.

To use your API key there, add it as a Codespaces secret named `ANTHROPIC_API_KEY` at github.com/settings/codespaces before you create the codespace.

## How it works

| File | What it does |
|---|---|
| `server.js` | Express server. It creates lessons, streams tutor replies (server-sent events) and saves lessons to `data/lessons.json`. |
| `prompts.js` | The planning prompt and the Socratic tutor system prompt. Edit these to change the tutor's style, grade level or rules. |
| `public/index.html` | Parent Corner |
| `public/learn.html` | Student chat |
| `mock.js` | Canned replies for `npm run mock` |

The app uses the `claude-opus-5-5` model with server-side refusal fallback enabled. Lessons are stored in a local JSON file. There is no login, so run it on your home network only. Don't expose it to the internet as-is.
