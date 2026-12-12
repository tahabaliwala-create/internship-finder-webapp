# Free AI backend (Cloudflare Worker)

Momen's free plan has a one-off allowance of AI points, so the public site's AI features stop once it is used up. This Worker is a free, monthly-renewing replacement. The page tries it first (`AI_URL` in `index.html`) and falls back to Momen.

- **Code:** `worker/ai-worker.js`. It holds the same system prompt and ten tasks (`SYSTEM` is also the source of the task blocks in the Momen flow's **Pick task instructions** node) as the Momen agent (`docs/momen-setup.md`); rebuild it from that file when the prompts change.
- **Models:** Groq first (free API key, fast open models), then Cloudflare Workers AI (free daily allowance, no key, built into the Worker).
- **Privacy:** the Worker stores and logs nothing. It only answers the site's own address (`ORIGINS`). Students' text goes to Groq or Cloudflare only when they press an AI button (or open a CV page, for the objective and statement). We don't use Gemini's free tier, because Google uses free-tier inputs to improve its products.

## What you need

1. **A Cloudflare account** (free): https://dash.cloudflare.com/sign-up
2. **A Groq API key** (free, optional but better answers): https://console.groq.com → sign in → **API Keys** → **Create API Key**. Copy it once; you'll paste it into Cloudflare, never into the repo or a chat.

## Option A: Claude deploys it

1. In Cloudflare: **My Profile → API Tokens → Create Token**, use the **Edit Cloudflare Workers** template, pick your account under Account Resources, and create it. Enter the token in Claude's secure credential form for `api.cloudflare.com` (never in chat).
2. Tell Claude your **Account ID** (Workers & Pages overview, right-hand side; it isn't secret) and your site's address.
3. Claude uploads the Worker with the Workers AI binding, turns on its `workers.dev` address, sets `ORIGINS`, and puts the address in `AI_URL`.
4. Add the Groq key yourself: **Workers & Pages → internship-finder-ai → Settings → Variables and Secrets → Add**, type **Secret**, name `GROQ_API_KEY`, paste the key, **Deploy**.

## Option B: do it in the dashboard

1. **Workers & Pages → Create → Create Worker**, name it `internship-finder-ai`, **Deploy**, then **Edit code**, replace everything with `worker/ai-worker.js`, **Deploy**.
2. **Settings → Bindings → Add → Workers AI**, variable name `AI`.
3. **Settings → Variables and Secrets:** `ORIGINS` (text) = your site's address, e.g. `https://intern-net.xyz,https://www.intern-net.xyz,http://localhost:8000`; `GROQ_API_KEY` (secret) = your Groq key.
4. Copy the Worker's address (`https://internship-finder-ai.<you>.workers.dev`) into `AI_URL` in `index.html`.

## Optional settings

- **Fallback chain:** the Worker tries each model in turn and moves on when one is busy, over its free limit or down: `GROQ_MODELS` (default `llama-3.3-70b-versatile,openai/gpt-oss-120b,qwen/qwen3-32b,llama-3.1-8b-instant`; each Groq model has its own limits), then `CF_MODELS` (default `@cf/meta/llama-3.3-70b-instruct-fp8-fast,@cf/meta/llama-3.1-8b-instruct`), then OpenRouter's free models if `OPENROUTER_API_KEY` is set (`OPENROUTER_MODELS`, default `meta-llama/llama-3.3-70b-instruct:free`), then the page falls back to Momen. Comma-separated; edit if a model is retired (check Groq's, Cloudflare's and OpenRouter's model lists). Use one account per provider: several accounts to get round limits breaks their terms.
- A **Rate Limiting** binding named `RL` limits requests per visitor.

## Free limits (check the providers' pages; they change)

- Groq free tier: rate limits per minute and per day, shown in the Groq console; over the limit it returns an error, never a charge.
- Cloudflare Workers AI: 10,000 "neurons" a day free, then the Worker falls back to Momen.
