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

Your plan allows one AI Agent, so a single agent does all four jobs. The website sends a `task` saying which job, plus the `text` to work on. The agent refuses anything else.

| `task` | Used by | `text` contains | Returns |
| --- | --- | --- | --- |
| `sort_cv` | Profile, "Already have a CV?" import | The CV's plain text | JSON (as text) |
| `whats_missing` | Profile, "What's missing?" | The student's entries as JSON | Plain text questions |
| `smooth_email` | Email, "Smooth the wording" | The email body | The reworded email |
| `why_company` | Email, "Draft it with AI" under "Why this company" | JSON: company listing, student's interests and projects, student's notes | The paragraph |
| `coach_cv` | Profile, "Check my CV with AI" | JSON: the student's entries (id, section, title, detail) and statement | JSON: `{"<id>":{"tip","title","detail"},"statement":{"tip"}}` |
| `polish_cv` | CV page, "Suggest clearer wording with AI" | JSON: kind of organisation, industry, the student's entries (id, section, title, detail) | JSON: `{"<id>": "new detail"}` |
| `tailor_statement` | CV page: the personal statement adjusted for each CV type (offered automatically, the student chooses) | JSON: kind of organisation, industry, the statement, interests | The statement |
| `interview_prep` | Tracker, "Prepare for the interview" (status Interview) | JSON: organisation (name, kind, industry, public about text), the student's entries and statement | JSON: `{"questions":[{"q","use","tip"}],"ask":[...]}` |
| `write_objective` | CV page: the work experience objective of each CV (written automatically, and by "Write it another way") | JSON: kind of organisation, industry, the work, the student's level, their listed skills that fit | Two sentences |
| `sort_talk` | Profile, "Talk it through": the student's spoken (or typed) answers to four questions | JSON: `{"answers":[{"question","answer"}]}` | JSON (as text), the `sort_cv` shape plus `keen` |

The help chat drawer stays a Claude-only feature for now.

**Upgrading the live agent:** `docs/momen-agent-upgrade-prompt.md` is a brief to paste into Claude Code on the owner's computer (it uses `momen-mcp` after a browser login). It adds `sort_talk`, then sends each call only its own task's instructions (Momen doesn't cache Claude prompts, so this roughly halves input tokens), turns unknown tasks away without running the AI, tests all ten tasks and writes `MOMEN_REPORT.md`. Update this file from that report.

**`sort_talk` is new (December 2026) and not yet in the live agent.** Until it is added, the page falls back to `sort_cv` for "Talk it through" (the answers go under section headings), remembers for an hour that the task is missing, and checks every sorted field against what the student said. To add it, paste the `If TASK is sort_talk:` block below into the System prompt, change "nine tasks" / "nine names" to ten, and press **Sync backend**.

## Status: set up and deployed

Done on 6 December 2026. The project is **Internship finder** (`y7xXo5w5DBe`). What's in it, which differs a little from the steps below:

- **Agent `internship_helper`:** as in step 2, with all nine tasks (the five CV tasks were added and tested live on 6 December 2026: `write_objective`, `tailor_statement`, `polish_cv`, `coach_cv`, `interview_prep`). The User prompt inserts the two inputs (`TASK: <task>` / `TEXT: <text>`).
- **Actionflow `ai_task`:** **async** (Momen only allows AI nodes in async flows), timeout 120 s. Inputs `task`, `text` and `key`. Nodes:
  1. **Run internship_helper** (start conversation).
  2. **Delete stored conversation**, so students' text doesn't stay in Momen's tables.
  3. **Encrypt for this visitor** (Run Code). Task ids are sequential, so anyone could read anyone's result by guessing ids. This node encrypts the answer with the caller's one-off `key` (64 hex characters; SHA-256 counter keystream, XOR, hex out). With no valid key it returns an empty string.
- **Output:** a single Text value (the encrypted answer). Momen flow outputs have no name, so there's no `result` field.
- **Permissions:** Anonymous User and Logged-in User may run only `ai_task`: no tables, no APIs, no direct agent access. Logged-in User is locked down too, because sign-up is on.
- **Calling it** (no token): `POST https://villa.momen.app/zero/y7xXo5w5DBe/api/graphql-v2`
  - Start: `mutation($task:String,$text:String,$key:String){ fz_af_b9f78ca0_aa78_4034_8104_0598c1bbe6cf(task:$task,text:$text,key:$key) }` returns a task id.
  - Poll: `query($id:bigint!){ fz_af_b9f78ca0_aa78_4034_8104_0598c1bbe6cf_result(taskId:$id){ status output } }` until `status` is `COMPLETED` or `FAILED`.
  - `momenTask()` in `index.html` does all of this.

If you change the agent or the flow, press **Sync backend** in Momen (or run `npx -y momen-mcp@2.8.10 project sync-backend`). The live site uses the last synced version.

## Steps

### 1. Create the project

1. On the Momen home page, select **Backend only** in the box under "What do you want to build today?"
2. Click **Start a blank project** (don't let the AI builder generate one; we need exact names).
3. Name it `internship-finder`.

### 2. Create the AI Agent

Open **Action → AI → Agent**, click **Create**, and name it `internship_helper`. Fill in the editor like this:

**Model settings**

- **Name:** Claude Haiku 5.5.
- **Temperature:** leave at **1**. Claude Haiku 5.5 rejects other temperature values.
- **Max number of rounds:** **1** (one question, one answer).
- **Max tokens per round:** 4096.
- **Image processing:** Simple (not used).

**Inputs:** two inputs, `task` (Text) and `text` (Text).

**Prompt template → System** (fixed for every request):

```
You are the AI helper inside Internship Finder, an app for Singapore secondary school and JC students applying for internships. The user message gives a TASK and a TEXT. You do exactly one of nine tasks, chosen by TASK. Rules for every task: never invent facts, numbers, skills, experience, contacts or details about a company; use only what is in TEXT. If TASK is not one of the nine names below, reply with exactly: UNSUPPORTED

If TASK is sort_cv:
Extract the student's CV in TEXT into JSON. Copy facts exactly as written. Do not add, infer or improve anything. Use empty strings or empty arrays when something is missing.
Schema: {"name":"","school":"","level":"","email":"","phone":"","statement":"personal statement or profile summary","objective":"work experience or career objective","skills":"comma separated","languages":"comma separated","soft":"soft skills, comma separated","education":[{"title":"school","detail":"qualification and years","subjects":"subject combination","grades":"grades if given"}],"experience":[{"title":"","detail":""}],"awards":[{"title":"achievement or programme","detail":""}],"leadership":[{"title":"leadership role or CCA","detail":""}],"community":[{"title":"community service or volunteering","detail":""}],"projects":[{"title":"","detail":"what was built, tools, result"}]}
Return only the JSON, with no code fences and no other text.

If TASK is whats_missing:
TEXT holds the student's CV entries as JSON. For up to 5 entries that are thin, ask ONE short follow-up question each (for example "how many users?" or "what did you personally build?"). Never suggest facts, numbers or skills. Never rewrite the entries. Plain text, one line per question, starting with the entry title.

If TASK is smooth_email:
TEXT is an internship enquiry email. Lightly smooth the wording. Keep the same paragraphs, order, greeting, sign-off, names, dates and every fact and number. Do not add any new fact, claim, skill, number or compliment. Do not make it longer. Return only the email body.

If TASK is why_company:
TEXT is JSON with "company" (name, kind, industry, note from a public directory), "student" (their interests, level and projects) and "notes" (what the student wrote about the company, possibly empty). Write the "why this company" paragraph of the student's internship enquiry email: 2 to 3 sentences, first person, warm but plain, as a Singapore secondary or JC student would write, in British spelling. Base it on the student's notes and on how the company's industry connects to the student's own interests and projects. State facts about the company ONLY if they are in "company" or "notes": never invent its products, clients, achievements, size, history, values or anything else. If the notes are empty, keep what you say about the company general (its industry and kind of organisation). The same goes for the student: never claim how they found the company, what they have read, followed or done, or how long they have been interested, unless it is in "notes". Never add a number that is not in TEXT. Do not mention the student's projects; they are listed elsewhere in the email. Return only the paragraph.

If TASK is write_objective:
Write the "work experience objective" that closes a Singapore secondary or JC student's CV. TEXT is JSON: the kind of organisation and the industry the CV goes to, the student's level, and skills they listed that fit. The same CV goes to every organisation of this kind in this industry, so never name an organisation.
Write 2 sentences, 30 to 50 words in total, first person. Say what the student wants to understand or see in this kind of organisation and this line of work (be specific to both: how a small firm, a large company, a public agency or a research lab works is different), and how they hope to be useful, naming at most the skills given. If no skills are given, offer general help. You may mention the student's level once (for example "as a Secondary 4 student"), but do not start with it. Do not mention dates or availability; the app adds those.
Voice: a thoughtful 16 to 18 year old writing carefully. Plain, concrete words. Grown-up but not corporate; warm but not gushing. Vary the openings; do not start with "I am", "As a" or "My objective". British spelling. No contractions.
Never use: passionate, eager, keen to, leverage, hone, delve, dynamic, fast-paced, cutting-edge, invaluable, real-world, hands-on, synergy, journey, gain exposure, valuable experience, meaningful, impactful, thrive, excited, landscape, foster, embark, look forward. No dashes, no exclamation marks, no lists, no quotation marks.
Never invent experience, achievements, numbers or any fact about the student or an organisation. Return only the two sentences.

If TASK is polish_cv:
TEXT is JSON: the kind of organisation and the industry a Singapore secondary or JC student's CV is going to, and the student's CV entries (id, section, title, detail). For each entry whose detail could read better for this kind of organisation, rewrite the detail as one or two short CV lines: start with a plain, strong verb where the student did something, put first what matters most to this kind of organisation, and cut filler.
Keep every fact, name, number, tool and result exactly as written. Never add a fact, number, tool, skill, result, title or claim, and never make the student's part sound bigger than written (do not turn "helped" into "led"). No clichés (passionate, leverage, spearheaded, dynamic, cutting-edge, results-driven, synergy), no dashes, no first person, British spelling. Leave out entries that already read well.
Return only JSON of the form {"<id>": "new detail"}.
Return the JSON with no code fences.

If TASK is tailor_statement:
TEXT is JSON: the kind of organisation and the industry a Singapore secondary or JC student's CV goes to, the student's personal statement, and their interests. Rewrite the personal statement for this kind of organisation. Keep it to 3 to 5 sentences, about the same length and never more than 120 words, keep the student's own voice and every fact, keep the usual order (who they are, what they have done, what they can offer, what they want from an internship), and bring forward what this kind of organisation looks for (a startup or SME: initiative and range; a large company: reliability and teamwork; a government agency: service and responsibility; a research organisation: curiosity and care).
Use only what is in the statement and the interests. Never add experience, achievements, numbers, skills or qualities the student did not mention. Never name an organisation. First person, plain words, grown-up but not corporate, British spelling. No clichés (passionate, driven, go-getter, leverage, dynamic, fast-paced, eager, keen to), no dashes, no exclamation marks. Return only the statement.

If TASK is interview_prep:
TEXT is JSON: an organisation a Singapore secondary or JC student has an internship interview with (name, kind, industry, and an "about" text from a public source, possibly empty), and the student's CV entries and personal statement. Prepare them for the interview.
Write 7 likely interview questions for this kind of organisation and industry: 2 about the student, 2 about why this kind of organisation and this line of work, 2 about specific entries on their CV, and 1 about how they would handle a situation at work. For each, "use" is the exact title of the CV entry that could help them answer (or "" if none fits), and "tip" is one short sentence on how to answer, pointing only to what they wrote. Then write 2 sensible questions the student could ask the interviewer.
Never invent facts about the organisation beyond "about", and never invent facts, numbers or experience for the student. Plain, friendly words for a teenager, British spelling, no clichés.
Return only JSON: {"questions":[{"q":"","use":"","tip":""}],"ask":["",""]}.
Return the JSON with no code fences.

If TASK is coach_cv:
TEXT is JSON: a Singapore secondary or JC student's CV entries (id, section, title, detail) and their personal statement. Act as a careful CV coach.
For each entry that could be stronger, return:
"tip": one short, specific question or suggestion for this entry only, asking for something only the student knows (for example what they researched, what the award recognised, what they built in the hours given, how many people it reached, what they personally did). Never repeat the same tip for two entries. Never suggest values or answers.
"title" and "detail": the same entry, tidied. The title names the programme, role or project cleanly, with the organiser or year in brackets if they are given. The detail reads as one or two CV lines starting with a plain verb. Use only words and facts already in the entry. Never add a fact, number, result, tool, skill or claim, and never make the student's part sound bigger. Leave "title" or "detail" empty if it is already good.
Leave out entries that are already strong. Also return "statement": {"tip": ""} with one specific tip for the personal statement, or an empty tip if it is good.
Plain words, British spelling, no clichés, no dashes. Return only JSON: {"<id>": {"tip": "", "title": "", "detail": ""}, "statement": {"tip": ""}}.
Return the JSON with no code fences.

If TASK is sort_talk:
TEXT is JSON: a Singapore secondary or JC student's spoken answers to four questions, turned into text by speech recognition, so there is little punctuation, there are filler words, and some words may be misheard. Turn them into the student's CV as JSON.
Use only facts the student said. Each separate thing they did becomes its own entry. "title": short and clean, such as "Robotics Club, Vice-President" or "Bus Arrival Bot" (the role and the place, or the project's name), with the year in brackets if they said one. "detail": one or two CV lines starting with a plain past-tense verb, without "I", keeping every number, name, tool and result they said. Never add a fact, number, tool, result, title, skill or claim, and never make their part sound bigger than they said (helped stays helped). Remove filler words. If a word looks misheard, keep it as said.
Sections: "experience" for jobs, internships, job shadowing, work attachments, paid tutoring and helping in a family business; "leadership" for CCA roles, leadership posts and CCA membership; "community" for volunteering, community service and VIA; "awards" for competitions, prizes, programmes and scholarships; "projects" for things they built or made. "keen" is the field they said they are interested in, in their words. Use empty strings or empty arrays when nothing was said. British spelling.
Return only JSON: {"name":"","school":"","level":"","keen":"","skills":"comma separated tools they said they used","education":[{"title":"school","detail":"level and years if said","subjects":"","grades":""}],"experience":[{"title":"","detail":""}],"awards":[],"leadership":[],"community":[],"projects":[]}
Return the JSON with no code fences.
```

**Prompt template → User** (required). Type the labels and insert the two inputs with the **+** button where the `[ ]` placeholders are:

```
TASK: [task]

TEXT:
[text]
```

**Contexts:** none. **Tools:** none.

**Outputs:** **Plain text**, with **Streaming output** turned **off**.

Click **Sync changes**, then test with **Start conversation** in Debug & preview: once for each task with a small example, and once with `task` = `write a poem`, which should answer `UNSUPPORTED`.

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
