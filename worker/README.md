# Ask AI chat: setup

The chat page on the portfolio sends each question to a small Cloudflare Worker in this folder. The Worker holds the API keys, adds what the assistant knows about Joeram's work, calls a free model and streams the answer back. The keys never reach the browser and are never written in the code.

Groq answers first. If Groq refuses because its free limit is used up, the Worker tries OpenRouter.

## What is in this folder

- `src/index.js` the Worker: checks the request, counts messages per visitor, calls the model.
- `src/knowledge.js` what the assistant knows and the rules it follows. Edit this to teach it something new.
- `wrangler.toml` the Worker's settings: allowed website, model names, the message counter.
- `.dev.vars` local testing only. It turns on stand-in replies so no key is needed. Not committed.

## One-time setup (about 15 minutes)

Run every command from this `worker` folder.

### 1. Get a Groq key

1. Go to https://console.groq.com and sign in with the joeram.chavez07 Google account.
2. Open **API Keys**, choose **Create API Key**, name it `portfolio-chat`.
3. Copy the key (it starts with `gsk_`). You only see it once.

### 2. Get an OpenRouter key

1. Go to https://openrouter.ai and sign in with the same account.
2. Open **Keys**, choose **Create Key**, name it `portfolio-chat`.
3. Copy the key (it starts with `sk-or-`).

No payment card is needed for either. Free models on OpenRouter allow about 50 requests a day on an account with no credit.

### 3. Log in to Cloudflare

```
npx wrangler login
```

A browser tab opens. Sign in with the joeram.chavez07 Cloudflare account and choose **Allow**.

### 4. Create the message counter

```
npx wrangler kv namespace create RATE
```

It prints an `id`. Open `wrangler.toml` and replace `REPLACE_WITH_KV_NAMESPACE_ID` with it.

### 5. Save the keys as secrets

Each command asks you to paste a value. Nothing is saved in this folder.

```
npx wrangler secret put GROQ_API_KEY
npx wrangler secret put OPENROUTER_API_KEY
npx wrangler secret put RATE_SALT
```

For `RATE_SALT`, type any long random text. It scrambles visitor addresses before they are counted.

### 6. Deploy the Worker

```
npx wrangler deploy
```

It prints the Worker's address, like `https://joeram-portfolio-chat.<your-name>.workers.dev`.

### 7. Point the website at it

In the project's main folder (one level up), create a file named `.env.production` with one line, using the address from step 6:

```
VITE_CHAT_API=https://joeram-portfolio-chat.<your-name>.workers.dev
```

Then build and deploy the site as usual (`npm run deploy`).

## Check it works

Open the live site, choose **Ask AI**, and click a suggested question. A real answer should type out. If it says the assistant is busy, run `npx wrangler tail` in this folder and ask again to see the error.

## Test on this computer without keys

```
npx wrangler dev
```

With `.dev.vars` in place the Worker gives a stand-in reply, so you can test the chat page without using any free allowance. The site's `.env.local` already points the chat page at `http://localhost:8787`.

## Limits and rules

- 20 messages per visitor per hour, 500 characters per message.
- Only pages on the address in `ALLOWED_ORIGINS` can use the Worker.
- The last 8 messages go with each question. Nothing is stored or logged.
- The assistant talks only about Joeram's work. It will not discuss pay or expected salary, personal background, or name clients.

## Change the models

Edit `GROQ_MODEL` or `OPENROUTER_MODEL` in `wrangler.toml` and run `npx wrangler deploy`. Free model names change over time. The current free list is at https://openrouter.ai/models?q=free and Groq's at https://console.groq.com/docs/models.
