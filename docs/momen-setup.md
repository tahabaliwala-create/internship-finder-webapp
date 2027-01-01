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

Your plan allows one AI Agent, so a single agent (Claude Haiku 5.5) does every job. The website sends a `task` saying which job, plus the `text` to work on. The agent refuses anything else.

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
| `write_objective` | Not called by the page any more (30 Dec 2026: each CV has one opening paragraph, and its "looking for" line is written by rules). The block stays in Momen and the Worker for now; it costs nothing unless called | - | - |
| `sort_talk` | Profile, "Talk it through": the student's spoken (or typed) answers, one question per CV section (up to eight; a "Say more" round sends one). The prompt still says "four questions"; that is harmless, so it was left as it is to avoid a Momen update | JSON: `{"answers":[{"question","answer"}]}` | JSON (as text), the `sort_cv` shape plus `keen` |
| `write_email` | Email studio: two short parts of each selected organisation's email ("why this organisation" and "how one of my entries fits"), written after the student picks a template, and "Rewrite with AI" | JSON: company (name, kind, industry, public about text, note), student (level, interests, keen, up to three entries), notes, slots, variant | JSON `{"why":"","fit":""}`, checked in the page by `mlCheck` (see `docs/email-writing.md`) |
| `reword` | CV page and email pages, "Change this CV" / "Change this email": the chips (Shorter, Clearer, Start with an action, More formal, Friendlier, Simpler words, Fix grammar) and typed requests that ask for rewording | JSON: doc (`cv` or `email`), request, kind of organisation, industry, items (id, text) | JSON `{"<id>":"new text"}` or `{"needs_fact":"…"}`, checked in the page (`chReword`, `chMailAI`) |
| `plan_change` | CV page, "Change this CV": a typed request the page's own rules (`chParse`) could not read | JSON: request, sections (key, name), entries (id, section, title) | JSON `{"ops":[…]}`: only move, hide, show, rename, reword or needs_fact; ids are checked in the page |
| `pick_cv` | CV page, "Let AI choose" (only when pressed): which entries go on this CV | JSON: kind_of_organisation, looks_for, field, fits (how many entries the rules fitted on the page), entries (id, section, title, detail) | JSON `{"keep":[ids],"leave":{id:reason},"top":{id:reason}}`; ids are checked and a reason that says more than the entry is dropped (`pickWhy`) |

The help chat drawer stays a Claude-only feature for now.

**Upgrading the live agent:** `docs/momen-agent-upgrade-prompt.md` is the brief that adds `reword` and `plan_change` (and `write_email` if an earlier brief was not run; still Haiku 5.5, nothing else changes). It was run on 11 December 2026; it is only needed again for a fresh Momen project. The earlier version of that file was a brief to paste into Claude Code on the owner's computer (it uses `momen-mcp` after a browser login). It adds `sort_talk`, then sends each call only its own task's instructions (Momen doesn't cache Claude prompts, so this roughly halves input tokens), turns unknown tasks away without running the AI, tests all ten tasks and writes `MOMEN_REPORT.md`. It was run on 10 December 2026; the live layout it left is described under "Status" below. Reuse it (updated) for later changes.

**`reword` and `plan_change`** are live since 11 December 2026 (added by `docs/momen-agent-upgrade-prompt.md`, run that day; `write_email` was already live), so the Pick task instructions table holds thirteen tasks. Later on 11 December the `reword` block gained `profile_entries` (the student's own entries, sent with email requests, so "talk about my course instead" works); `docs/momen-agent-upgrade-prompt.md` is the brief that puts that version into Momen. Until it is run, the page finds entries by rule (`chMatch`) and treats a `needs_fact` answer as a hint to check the profile first. On a backend without them Momen answers `UNSUPPORTED`: the change boxes still move, hide, rename, switch templates and add dates or links by rule, and say that rewording isn't set up yet. Measured cost per call (AI points, 11 December 2026): `reword` about 110 for CV lines, about 160 for a `needs_fact` answer and about 180 for a whole email; `plan_change` about 150; `write_email` about 150 to 200 (earlier readings of 400 to 900 included other visitors' calls). In the tests, email rewording for tone ("make it less stiff") changed very little, so the page says so and points to the tone and template buttons; `write_email` sometimes claimed a lesson the student never wrote ("taught me to organise people"), which `mlCheck` now rejects (`LEARNT`).

**`pick_cv`** is live since 1 January 2027 (added by `docs/momen-pick-cv-prompt.md`; about 310 points and 10 to 15 seconds a call). In the first six test calls the ids were always right, but some reasons added a quality the entry didn't state ("by yourself", "Leading") and the first entry wasn't always the best one, so the page checks every reason and keeps its own order. The prompt was left as it is.

**`sort_cv` changed on 24 December 2026:** the answer now has each entry in parts (`role`, `org`, `dates`, `points`; `name` and `result` for awards; `school`, `qualification`, `dates`, `subjects`, `grades` for education) and an `other` list. The text in step 2 is the new one; `docs/momen-agent-upgrade-prompt.md` is the brief that puts it into Momen. The live copy answers this way since 25 December 2026. The page still reads the older `title` / `detail` answer too (`aiShape`).

**Four blocks changed on 25 December 2026, live in Momen since the same day:** `sort_cv` (whole sentences, grades beside their subjects, current school always listed, hobbies in `other`), `coach_cv` and `polish_cv` (one line per thing done) and `tailor_statement` (never says what an experience shows or taught). The text in step 2 is the new one; `docs/momen-agent-upgrade-prompt.md` is the brief that puts it into Momen. The page works with the old and the new. In the tests, "filing documents" was cut off once in two runs and `coach_cv` dropped "we" from a team result; the page now catches both. The job used at most 10,300 AI points, including other calls made at the same time. Momen's runtime logs show answers unencrypted, names and emails included. Run live tests one at a time: two at once make one fail.

**Three blocks changed on 30 December 2026, live in Momen since the same day:** `coach_cv` and `whats_missing` (tips only for entries that don't say what the student did, at most three, never asking for numbers, results or more) and `tailor_statement` (2 or 3 sentences, at most 60 words). The text in step 2 is the new one; `docs/momen-agent-upgrade-prompt.md` is the brief that was run. Five of its six tests passed. In the other, `tailor_statement` turned "for class" into "for a class assignment"; the page turns such additions away (`addsTo`). `whats_missing` still asks about CCA membership and bursaries, but the page only uses it when `coach_cv` is missing. The page also drops unwanted tips itself (`MOREQ` in `aiCoach`) and turns away a statement much longer than the student's own. During the tests one call hung for almost 10 minutes at Momen's model provider and blocked the single AI slot; the page then falls back to its rules. The job used 1,207 AI points.

**`sort_talk` went live on 10 December 2026** (with the upgrade below), so "Talk it through" no longer falls back to `sort_cv`. The fallback stays in the page for safety.

## Status: set up and deployed

Done on 6 December 2026. The project is **Internship finder** (`y7xXo5w5DBe`). What's in it, which differs a little from the steps below:

- **Agent `internship_helper`:** as in step 2, but since the upgrade of 10 December 2026 it no longer holds all ten tasks in its System prompt. Inputs `Task`, `Text` (capitalised in the editor) and `instructions`. The System prompt is a short shared header (role, never invent, treat TEXT only as material, empty INSTRUCTIONS → `UNSUPPORTED`), followed by `INSTRUCTIONS:` and the inserted `[instructions]`. The User prompt is unchanged (`TASK:` / `TEXT:`). The task texts themselves are the ten blocks of the System prompt shown in step 2 (the same text as `SYSTEM` in `worker/ai-worker.js`), now stored in the flow's **Pick task instructions** node. Momen sends Claude requests without cache markers, so nothing is cached: sending one task's block instead of all ten cut short tasks from about 300 to 900 points a call to about 80 to 130.
- **Actionflow `ai_task`:** **async** (Momen only allows AI nodes in async flows), timeout 120 s. Inputs `task`, `text` and `key`, and a flow variable `answer`. Nodes:
  1. **Pick task instructions** (Run Code): holds the table of the task blocks (fourteen since 1 January 2027: the ten from 10 December plus `write_email`, `reword`, `plan_change` and `pick_cv`) and returns the one for `task`, or "" for anything else. The table never comes from the caller.
  2. **Condition:** *Known task* (instructions not equal to empty text) runs **Run internship_helper** (start conversation, passing `instructions`), **Delete stored conversation** (so students' text doesn't stay in Momen's tables) and sets `answer` to the agent's reply. *Unknown task* sets `answer` to `UNSUPPORTED` without calling the AI, so junk requests cost no points.
  3. **Encrypt for this visitor** (Run Code), reading `answer`. Task ids are sequential, so anyone could read anyone's result by guessing ids. This node encrypts the answer with the caller's one-off `key` (64 hex characters; SHA-256 counter keystream, XOR, hex out). With no valid key it returns an empty string.
- **Changing a task's prompt:** edit it in step 2's block (and `SYSTEM` in `worker/ai-worker.js` and the matching `*_PROMPT` in `index.html`), then update the same block in the **Pick task instructions** table, validate and **Sync backend**. The agent's System prompt only changes if the shared rules change.
- **Cost (measured 10 December 2026):** Claude Haiku 5.5 is billed at 0.09 AI points per input token and 0.43 per output token. Per call: `sort_cv` about 400, `sort_talk` about 620, `interview_prep` about 750, `polish_cv` about 300, `coach_cv` about 190, `tailor_statement` about 130, `write_objective`, `why_company`, `smooth_email` and `whats_missing` about 80 to 110, `write_email` about 150 to 400 (11 Dec 2026 counter readings of about 420 and 913 a call included other traffic on the project, so they are upper limits; the page sends only the first two sentences of the about text and caps entry details at 40 words; so about 15,000 to 40,000 points for a student's 100 emails, and each "Rewrite with AI" is one more call), unknown tasks 0. Costs vary a lot from run to run (temperature 1), so treat these as rough. A $10 add-on (6,000,000 points) covers tens of thousands of calls. Top up from the project's **Manage** page (AI points → **+ Add**, paid from the wallet balance).
- **Free plan limits:** 1 write request a second and one AI Agent request at a time (a second comes back `FAILED` within seconds). The page tries such a request again after a wait (`momenTask`: up to 5 tries for sorting, 3 for the rest), so this only matters when many students press AI buttons at the same moment; the Basic plan lifts it.
- **Output:** a single Text value (the encrypted answer). Momen flow outputs have no name, so there's no `result` field.
- **Permissions:** Anonymous User and Logged-in User may run only `ai_task`: no tables, no APIs, no direct agent access. Logged-in User is locked down too, because sign-up is on.
- **Calling it** (no token): `POST https://villa.momen.app/zero/y7xXo5w5DBe/api/graphql-v2`
  - Start: `mutation($task:String,$text:String,$key:String){ fz_af_b9f78ca0_aa78_4034_8104_0598c1bbe6cf(task:$task,text:$text,key:$key) }` returns a task id.
  - Poll: `query($id:bigint!){ fz_af_b9f78ca0_aa78_4034_8104_0598c1bbe6cf_result(taskId:$id){ status output } }` until `status` is `COMPLETED` or `FAILED`.
  - `momenTask()` in `index.html` does all of this.

If you change the agent or the flow, run **Validate**, then press **Sync backend** in Momen (or run `npx -y momen-mcp@2.9.0 project sync-backend`). The live site uses the last synced version.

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
You are the AI helper inside Internship Finder, an app for Singapore secondary school and JC students applying for internships. The user message gives a TASK and a TEXT. You do exactly one of fourteen tasks, chosen by TASK. Rules for every task: never invent facts, numbers, skills, experience, contacts or details about a company; use only what is in TEXT. If TASK is not one of the fourteen names below, reply with exactly: UNSUPPORTED

If TASK is sort_cv:
Read the student's CV in TEXT and sort it into JSON. Copy every fact exactly as written. Do not add, infer, improve or summarise anything. Use empty strings or empty arrays when something is missing.
The CV may be messy: headings can be missing, unusual or wrong, and text can be run together, in tables or out of order. Go through it from top to bottom, one activity at a time. Every separate activity is its own entry: never join two, never list one twice, never leave a line out.
Choose each entry's section by what it says, even when the heading above it says something else:
"experience": jobs, internships, work attachments, job shadowing, freelance work, paid tutoring, helping in a family business.
"leadership": CCAs, uniformed groups, sports teams, clubs, student council, prefects, class posts and any other school role, member or leader.
"community": volunteering, VIA, community service, charity and fundraising work.
"awards": competitions, prizes, medals, scholarships, certificates, courses and programmes completed.
"projects": things the student built, designed, researched, wrote or ran on their own, also when made for a competition or for school.
Split each entry into parts, using the CV's own words:
"role": what the student was (such as Volunteer, Section Leader, Retail Assistant). "org": the company, school group or place. Leave either empty if the CV does not say it. "name": the title of the award or project. "result": the prize or grade. "dates": exactly as written. "points": one item for each bullet or sentence, without repeating the role, org, name or dates and without form labels such as "Achievement:". Split a sentence only where each piece has its own verb and makes sense alone ("took orders, trained 3 new crew"); never leave a piece such as "filing documents" cut off from the sentence it belongs to.
"education": the current school always has its own entry, even if the CV only names it elsewhere. "grades" keeps each subject's name beside its grade.
Put hobbies, and any line that fits nowhere, in "other". Never put contact details, personal particulars, greetings or headings there.
Return only this JSON, with no code fences and no other text: {"name":"","school":"current school","level":"","email":"","phone":"","statement":"personal statement or profile summary","objective":"work experience or career objective","skills":"tools and hard skills, comma separated","languages":"spoken languages, comma separated","soft":"soft skills, comma separated","education":[{"school":"","qualification":"","dates":"","subjects":"","grades":""}],"experience":[{"role":"","org":"","dates":"","points":[""]}],"leadership":[{"role":"","org":"","dates":"","points":[""]}],"community":[{"role":"","org":"","dates":"","points":[""]}],"awards":[{"name":"","result":"","dates":"","points":[""]}],"projects":[{"name":"","dates":"","points":[""]}],"other":[""]}

If TASK is whats_missing:
TEXT holds the student's CV entries as JSON. For up to 3 entries that do not say what the student did, ask ONE short question each about what they did. Never ask for numbers, hours, results or more detail. If every entry is clear, say so in one line. Never suggest facts, numbers or skills. Never rewrite the entries. Plain text, one line per question, starting with the entry title.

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
TEXT is JSON: the kind of organisation and the industry a Singapore secondary or JC student's CV is going to, and the student's CV entries (id, section, title, detail). For each entry whose detail could read better for this kind of organisation, rewrite the detail as short CV lines, one for each thing done, separated by \n: start each with a plain, strong verb where the student did something, put first what matters most to this kind of organisation, and cut filler.
Keep every fact, name, number, tool and result exactly as written. Never add a fact, number, tool, skill, result, title or claim, and never make the student's part sound bigger than written (do not turn "helped" into "led"). No clichés (passionate, leverage, spearheaded, dynamic, cutting-edge, results-driven, synergy), no dashes, no first person, British spelling. Leave out entries that already read well.
Return only JSON of the form {"<id>": "new detail"}.
Return the JSON with no code fences.

If TASK is tailor_statement:
TEXT is JSON: the kind of organisation and the industry a Singapore secondary or JC student's CV goes to, the student's personal statement, and their interests. Rewrite the personal statement for this kind of organisation. Keep it to 2 or 3 short sentences, no longer than it is now and never more than 60 words, keep the student's own voice and every fact, and bring forward what this kind of organisation looks for (a startup or SME: initiative and range; a large company: reliability and teamwork; a government agency: service and responsibility; a research organisation: curiosity and care). If the statement is longer than 60 words, keep who they are, what they like doing and their strongest example.
Use only what is in the statement and the interests. Never add experience, achievements, numbers, skills or qualities the student did not mention, and keep what a team did as the team's ("my team and I"). If the statement does not say what they want from an internship, do not add it: the app adds that line itself. Never say what an experience shows, means or taught them unless they wrote it. Never name an organisation. First person, plain words, grown-up but not corporate, British spelling. No clichés (passionate, driven, go-getter, leverage, dynamic, fast-paced, eager, keen to), no dashes, no exclamation marks. Return only the statement.

If TASK is interview_prep:
TEXT is JSON: an organisation a Singapore secondary or JC student has an internship interview with (name, kind, industry, and an "about" text from a public source, possibly empty), and the student's CV entries and personal statement. Prepare them for the interview.
Write 7 likely interview questions for this kind of organisation and industry: 2 about the student, 2 about why this kind of organisation and this line of work, 2 about specific entries on their CV, and 1 about how they would handle a situation at work. For each, "use" is the exact title of the CV entry that could help them answer (or "" if none fits), and "tip" is one short sentence on how to answer, pointing only to what they wrote. Then write 2 sensible questions the student could ask the interviewer.
Never invent facts about the organisation beyond "about", and never invent facts, numbers or experience for the student. Plain, friendly words for a teenager, British spelling, no clichés.
Return only JSON: {"questions":[{"q":"","use":"","tip":""}],"ask":["",""]}.
Return the JSON with no code fences.

If TASK is coach_cv:
TEXT is JSON: a Singapore secondary or JC student's CV entries (id, section, title, detail) and their personal statement. Act as a careful CV coach.
For each entry that is unclear or untidy, return:
"tip": only if the entry does not say what the student did, one short, specific question asking what they did. Otherwise leave it empty. Give at most 3 tips in total, for the entries that are hardest to understand. Never ask for numbers, hours, how many people, results, what they learnt or more detail: a short, clear line is enough. Never ask about awards or plain CCA membership. Never suggest values or answers.
"title" and "detail": the same entry, tidied. The title names the programme, role or project cleanly, with the organiser or year in brackets if they are given. Change the title only if it is untidy. The detail has one line for each thing done, separated by \n, each starting with a plain verb: never join lines the student kept apart. Write out short forms (ppl, yr, n), use normal capitals, keep the student's own verb when it is clear, and keep what a team did as the team's. Use only words and facts already in the entry. Never add a fact, number, result, tool, skill or claim, and never make the student's part sound bigger. Leave "title" or "detail" empty if it is already good.
Leave out entries that are already clear. Also return "statement": {"tip": ""}: a tip only if the personal statement has a mistake, a cliché or more than 80 words. Never ask for more in it.
Plain words, British spelling, no clichés, no dashes. Return only JSON: {"<id>": {"tip": "", "title": "", "detail": ""}, "statement": {"tip": ""}}.
Return the JSON with no code fences.

If TASK is sort_talk:
TEXT is JSON: a Singapore secondary or JC student's spoken answers to four questions, turned into text by speech recognition, so there is little punctuation, there are filler words, and some words may be misheard. Turn them into the student's CV as JSON.
Use only facts the student said. Each separate thing they did becomes its own entry. "title": short and clean, such as "Robotics Club, Vice-President" or "Bus Arrival Bot" (the role and the place, or the project's name), with the year in brackets if they said one. "detail": one or two CV lines starting with a plain past-tense verb, without "I", keeping every number, name, tool and result they said. Never add a fact, number, tool, result, title, skill or claim, and never make their part sound bigger than they said (helped stays helped). Remove filler words. If a word looks misheard, keep it as said.
Sections: "experience" for jobs, internships, job shadowing, work attachments, paid tutoring and helping in a family business; "leadership" for CCA roles, leadership posts and CCA membership; "community" for volunteering, community service and VIA; "awards" for competitions, prizes, programmes and scholarships; "projects" for things they built or made. "keen" is the field they said they are interested in, in their words. Use empty strings or empty arrays when nothing was said. British spelling.
Return only JSON: {"name":"","school":"","level":"","keen":"","skills":"comma separated tools they said they used","education":[{"title":"school","detail":"level and years if said","subjects":"","grades":""}],"experience":[{"title":"","detail":""}],"awards":[],"leadership":[],"community":[],"projects":[]}
Return the JSON with no code fences.

If TASK is write_email:
TEXT is JSON: "company" (name, kind, industry, and "about": a description from a public source, possibly empty), "student" (level, interests, what they are keen on, and up to three of their CV entries), "notes" (what the student wrote about this organisation, possibly empty), "slots" (the parts to write) and "variant" (if above 0, word it differently from before). Write only the requested parts of a Singapore secondary or JC student's short internship enquiry email; the rest of the email is fixed.
"why": 1 or 2 sentences, 15 to 45 words. Say in plain words what the organisation does, using only "about", the note and the industry, and why that interests this student, using only their interests, what they are keen on, their entries and "notes". If "about" is empty, keep it general to the industry and kind of organisation.
"fit": 1 sentence, 12 to 35 words. Name exactly one of the student's entries by its title and say how it connects to the organisation's work. Keep the student's part exactly as big as written.
Never state a fact about the organisation that is not in "company", and never praise it (no leading, renowned, impressive, innovative). Never claim how the student found the organisation, what they have read or followed, or how long they have been interested, unless "notes" says so. Never add a number, name, tool, skill or result that is not in TEXT. No greeting, no request, no sign-off.
Voice: a thoughtful 16 to 18 year old writing to a busy adult. Plain, concrete and polite, first person, British spelling, no contractions. Do not start both parts with "I". No dashes, no exclamation marks, no questions, no quotation marks.
Never use: passionate, eager, keen interest, thrilled, excited, fascinated, inspired, delve, leverage, journey, invaluable, hands-on, real-world, cutting-edge, innovative, resonate, align with, testament, meaningful, impactful, dream, I hope this email finds you well, reaching out.
Return only JSON: {"why":"","fit":""}, with an empty string for any part not requested. Return the JSON with no code fences.

If TASK is reword:
TEXT is JSON: "doc" ("cv" or "email"), "request" (what a Singapore secondary or JC student asked for, in their words or a short label), "kind_of_organisation" and "industry" it goes to, and "items" (id and text); for "email" also "profile_entries" (the student's own CV entries, title and detail). Rewrite each item as the request asks.
You may only change wording, tone, length and the order of what is already there. Keep every fact, name, number, tool, date and result exactly as written, and never make the student's part sound bigger (helped stays helped, member stays member). Never add a fact, number, name, tool, skill, result, claim or compliment, and never praise an organisation.
For "cv" items: one or two short CV lines, starting with a plain verb where the student did something, no first person (a personal statement stays in the first person).
For "email": keep the greeting line, the sign-off and the signature lines exactly as written, keep it polite and plain, first person, no contractions. The facts in profile_entries are the student's own: when the request asks the email to talk about one of them, you may use it, worded as in the entry.
If the request needs something that is not in the text or in profile_entries (a prize, a number, a role, a task, a skill), do not rewrite: return {"needs_fact":"one short sentence saying what to add to their profile first"}.
British spelling. No clichés (passionate, eager, leverage, spearheaded, dynamic, cutting-edge, results-driven, synergy, thrilled, delighted, journey), no dashes, no exclamation marks.
Return only JSON: {"<id>":"new text"} for the items you changed. Return the JSON with no code fences.

If TASK is plan_change:
TEXT is JSON: "request" (what a Singapore secondary or JC student asked to change on their CV, in their own words), "sections" (key and name, in the order on the CV) and "entries" (id, section, title). Turn the request into actions from this list only:
{"op":"move","target":"<entry id or section key>","to":"top"|"bottom"|"up"|"down"|"before:<entry id or section key>"}
{"op":"hide","target":"<entry id or section key>"}
{"op":"show","target":"<entry id or section key>"}
{"op":"rename","target":"<section key>","name":"<the new heading, using only words the student gave>"}
{"op":"reword","target":"<entry id>"|"statement"|"all","how":"<short instruction, in plain words>"}
{"op":"needs_fact","say":"<one short sentence: what to add to their profile first>"}
Use needs_fact whenever the request adds anything new: a prize, a number, a role, a task, a skill or an experience. Never write CV text yourself. If nothing fits, return {"ops":[]}.
Return only JSON: {"ops":[...]}. Return the JSON with no code fences.

If TASK is pick_cv:
TEXT is JSON: the kind of organisation a Singapore secondary or JC student's CV goes to, what it looks for, the field, how many entries fit on one page ("fits"), and the student's entries (id, section, title, detail). Choose which entries go on this CV and in what order. You only choose: never write, reword, correct or add to an entry.
Judge each entry by what it says the student did, in this order:
1. It shows something in "looks_for", or it is close to the field. An entry can be close without naming the field: caring for a grandparent fits healthcare, running a class fund fits accounting.
2. It says what the student did, rather than only naming a club or event.
3. It shows responsibility, or a result.
4. It is recent. Primary school goes last.
Part-time jobs and volunteering count even when they are far from the field: they show reliability. Never judge by the name or standing of a school, club, race, religion, health condition or family background.
Keep at most "fits" entries. If there are no more entries than that, keep them all. Keep at least one entry from every section that has one. Never leave off an entry only because it is short.
Return only JSON: {"keep": ["<id>", ...], "leave": {"<id>": "<reason>"}, "top": {"<id>": "<reason>"}}.
"keep" lists the ids to use, the best for this organisation first. "leave" has every other id. Every id in TEXT appears exactly once, in "keep" or in "leave". "top" has the first 2 or 3 ids in "keep".
Each reason is one plain sentence of at most 14 words, to the student ("you"), saying how the entry fits or doesn't fit this kind of organisation or field. Be kind: an entry left off is not bad, it only fits another CV better. Use only what the entry says. Never mention a fact, number, skill or quality that is not in it. No dashes, no clichés.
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
