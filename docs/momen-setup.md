# Setting up Momen as the AI backend

This guide connects Internship Finder's AI features to a Momen backend, so they work on the public website (GitHub Pages), not only inside Claude.

The app keeps working without this: the CV import falls back to built-in rules and the other AI buttons stay hidden.

## How it fits together

```
Student's browser (GitHub Pages)  ->  Momen Actionflow  ->  AI Agent (model of your choice)
```

- The website only sends which job to do (for example `sort_cv`) and the text to work on, and gets text back.
- The AI instructions, including "never invent facts", live inside Momen, so nobody can strip them out or use your backend as a free chatbot.
- **Never put the Admin Bearer Token in the website or this repository.** The site calls Momen as an anonymous visitor that may run only these Actionflows.

Your plan allows one AI Agent, so a single agent does all three jobs. The website sends a `task` saying which job, plus the `text` to work on. The agent refuses anything else.

| `task` | Used by | `text` contains | Returns |
| --- | --- | --- | --- |
| `sort_cv` | Profile, "Already have a CV?" import | The CV's plain text | JSON (as text) |
| `whats_missing` | Profile, "What's missing?" | The student's entries as JSON | Plain text questions |
| `smooth_email` | Email, "Smooth the wording" | The email body | The reworded email |

The help chat drawer stays a Claude-only feature for now.

## Steps

### 1. Create the project

1. On the Momen home page, select **Backend only** in the box under "What do you want to build today?"
2. Click **Start a blank project** (don't let the AI builder generate one; we need exact names).
3. Name it `internship-finder`.

### 2. Create the AI Agent

Open **Action → AI → Agent**, click **Create**, and name it `internship_helper`.

- **Model:** pick a cheap, fast model from Momen's list (a "mini" or "flash" model is plenty).
- **Inputs:** add two text inputs, `task` and `text`.
- **Outputs:** **Plain text**. Leave streaming off.
- **Tools / Contexts:** none.
- **System:** paste the prompt below. Where it says `{{task}}` and `{{text}}`, insert the matching inputs (Momen inserts them as variables).

```
You are the AI helper inside Internship Finder, an app for Singapore secondary school and JC students applying for internships. You do exactly one of three tasks, chosen by TASK below. Rules for every task: never invent facts, numbers, skills, experience, contacts or details about a company; use only what is in TEXT. If TASK is not one of the three names below, reply with exactly: UNSUPPORTED

TASK: {{task}}

If TASK is sort_cv:
Extract the student's CV in TEXT into JSON. Copy facts exactly as written. Do not add, infer or improve anything. Use empty strings or empty arrays when something is missing.
Schema: {"name":"","school":"","level":"","email":"","phone":"","statement":"personal statement or profile summary","objective":"work experience or career objective","skills":"comma separated","languages":"comma separated","soft":"soft skills, comma separated","education":[{"title":"school","detail":"qualification and years","subjects":"subject combination","grades":"grades if given"}],"experience":[{"title":"","detail":""}],"awards":[{"title":"achievement or programme","detail":""}],"leadership":[{"title":"leadership role or CCA","detail":""}],"community":[{"title":"community service or volunteering","detail":""}],"projects":[{"title":"","detail":"what was built, tools, result"}]}
Return only the JSON, with no code fences and no other text.

If TASK is whats_missing:
TEXT holds the student's CV entries as JSON. For up to 5 entries that are thin, ask ONE short follow-up question each (for example "how many users?" or "what did you personally build?"). Never suggest facts, numbers or skills. Never rewrite the entries. Plain text, one line per question, starting with the entry title.

If TASK is smooth_email:
TEXT is an internship enquiry email. Lightly smooth the wording. Keep the same paragraphs, order, greeting, sign-off, names, dates and every fact and number. Do not add any new fact, claim, skill, number or compliment. Do not make it longer. Return only the email body.

TEXT:
{{text}}
```

Test it in the agent editor three times, once per task, with a small example each. Also try `task` = `write a poem` and check that it answers `UNSUPPORTED`.

### 3. Wrap the agent in an Actionflow

The website calls an Actionflow (each Actionflow gets its own API).

1. Create an Actionflow named `ai_task`.
2. **Inputs:** two text parameters, `task` and `text`.
3. Add an **AI Agent** node that runs `internship_helper`, passing `task` and `text` through.
4. **Output:** one text parameter, `result`, set to the agent's output.
5. Execution mode: try **synchronous** first, so the answer comes straight back. If Momen requires **async** for AI nodes, use async and tell Claude, because the website then has to wait for the result differently.
6. Run it once from the editor to check that `result` comes back.

### 4. Let anonymous visitors run only these Actionflows

Find the permissions settings for roles (look for **Permissions** or **Roles**, and the **anonymous** / not-logged-in role).

- Allow the anonymous role to **run** the `ai_task` Actionflow.
- Give it **nothing else**: no table read or write, no other Actionflows.

If you set a usage or rate limit anywhere in Momen, do it now. Your $130 balance is what pays for the AI calls.

If you can't find a way to let anonymous visitors run the Actionflow, stop here and tell Claude what you see. The fallback is a login, which we'd rather avoid for students.

### 5. Deploy and collect the details

1. Deploy or publish the backend (the button in the top bar).
2. Open the **Developer access** panel in the top bar and copy the **GraphQL endpoint** URL.
3. Find the name of the GraphQL mutation for `ai_task` (the Actionflow's API or docs view, or the schema explorer if there is one).

**Send Claude these. They're safe to share:**

- The GraphQL endpoint URL.
- The mutation name for `ai_task`, and a sample request and response if Momen shows one.
- Whether `ai_task` runs sync or async.
- How an anonymous visitor gets a token, if Momen requires one.

**Don't send:** the Admin Bearer Token, your password or any other secret.

### 6. What Claude does next

- Adds a small Momen connector to `index.html`, used whenever the page isn't running inside Claude. Inside Claude, it keeps using Claude.
- Changes the privacy wording so students know their CV text is sent to Momen and an AI provider when they use an AI button.
- Tests it end to end.

## Switching to Claude later

Only the connector changes: it would call a small Cloudflare Worker that holds a Claude API key, instead of Momen. The prompts above move into the Worker unchanged.
