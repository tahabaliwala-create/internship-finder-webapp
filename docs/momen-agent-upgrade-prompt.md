# Momen update: add the `reword` and `plan_change` tasks (Haiku 5.5)

*Run on 11 December 2026: `reword` and `plan_change` are live. Only needed again for a fresh Momen project.*

**How to use this (for you, the owner):**
1. Check there are some AI points left (Momen → project **Manage** → AI points). This job makes about 10 AI calls.
2. On your computer, open Terminal in a new empty folder, run `claude`, and paste **everything below the line** as your first message.
3. When it asks, log in to Momen in the browser window it opens. Never paste a token or password into the chat.
4. When it finishes, paste the contents of the `MOMEN_REPORT.md` it writes back into the web session, so the repo can be updated to match.

Until this is done the website still works: Momen answers `UNSUPPORTED` for these tasks, and the "Change this CV" and "Change this email" boxes do everything except AI rewording by rule.

(Earlier briefs, which added `sort_talk`, the **Pick task instructions** node and `write_email`, are in this file's git history.)

---

You are updating the Momen AI backend of **Internship Finder**, a static web app that helps Singapore secondary school and JC students write CVs and internship emails. Work carefully and step by step. Stop and ask me before doing anything that is not in these steps.

## What exists now

- Momen project **Internship finder**, exId `y7xXo5w5DBe`, **Free** plan: one AI Agent request at a time (a second one at the same moment fails with 429).
- **AI Agent `internship_helper`**: model **Claude Haiku 5.5**, temperature 1, max rounds 1, max tokens per round 4096. Inputs `Task`, `Text` and `instructions`. Its System prompt is a short shared header followed by `INSTRUCTIONS:` and the inserted `[instructions]`.
- **Actionflow `ai_task`** (async, timeout 120 s), inputs `task`, `text`, `key`:
  1. **Pick task instructions** (Run Code): a table of task blocks (`sort_cv`, `whats_missing`, `smooth_email`, `why_company`, `write_objective`, `polish_cv`, `tailor_statement`, `interview_prep`, `coach_cv`, `sort_talk`, and `write_email` if an earlier brief was run); returns the block for `task`, or "" for anything else.
  2. **Condition**: a known task runs the agent, deletes the stored conversation and sets `answer`; an unknown task sets `answer` to `UNSUPPORTED` without calling the AI.
  3. **Encrypt for this visitor** (Run Code).
- **Public API**: `POST https://villa.momen.app/zero/y7xXo5w5DBe/api/graphql-v2`, no token.

## The change

Add two tasks, `reword` and `plan_change`, to the table in **Pick task instructions**. If `write_email` is not in the table yet, add it too (block below). **Keep the model as Claude Haiku 5.5. Do not add an agent, change the model, the agent's System prompt, the permissions or anything else.** Copy each block word for word.

Key `reword`:

```
TEXT is JSON: "doc" ("cv" or "email"), "request" (what a Singapore secondary or JC student asked for, in their words or a short label), "kind_of_organisation" and "industry" it goes to, and "items" (id and text). Rewrite each item as the request asks.
You may only change wording, tone, length and the order of what is already there. Keep every fact, name, number, tool, date and result exactly as written, and never make the student's part sound bigger (helped stays helped, member stays member). Never add a fact, number, name, tool, skill, result, claim or compliment, and never praise an organisation.
For "cv" items: one or two short CV lines, starting with a plain verb where the student did something, no first person (a personal statement stays in the first person).
For "email": keep the greeting line, the sign-off and the signature lines exactly as written, keep it polite and plain, first person, no contractions.
If the request needs something that is not in the text (a prize, a number, a role, a task, a skill), do not rewrite: return {"needs_fact":"one short sentence saying what to add to their profile first"}.
British spelling. No clichés (passionate, eager, leverage, spearheaded, dynamic, cutting-edge, results-driven, synergy, thrilled, delighted, journey), no dashes, no exclamation marks.
Return only JSON: {"<id>":"new text"} for the items you changed. Return the JSON with no code fences.
```

Key `plan_change`:

```
TEXT is JSON: "request" (what a Singapore secondary or JC student asked to change on their CV, in their own words), "sections" (key and name, in the order on the CV) and "entries" (id, section, title). Turn the request into actions from this list only:
{"op":"move","target":"<entry id or section key>","to":"top"|"bottom"|"up"|"down"|"before:<entry id or section key>"}
{"op":"hide","target":"<entry id or section key>"}
{"op":"show","target":"<entry id or section key>"}
{"op":"rename","target":"<section key>","name":"<the new heading, using only words the student gave>"}
{"op":"reword","target":"<entry id>"|"statement"|"all","how":"<short instruction, in plain words>"}
{"op":"needs_fact","say":"<one short sentence: what to add to their profile first>"}
Use needs_fact whenever the request adds anything new: a prize, a number, a role, a task, a skill or an experience. Never write CV text yourself. If nothing fits, return {"ops":[]}.
Return only JSON: {"ops":[...]}. Return the JSON with no code fences.
```

Key `write_email` (only if it is missing):

```
TEXT is JSON: "company" (name, kind, industry, and "about": a description from a public source, possibly empty), "student" (level, interests, what they are keen on, and up to three of their CV entries), "notes" (what the student wrote about this organisation, possibly empty), "slots" (the parts to write) and "variant" (if above 0, word it differently from before). Write only the requested parts of a Singapore secondary or JC student's short internship enquiry email; the rest of the email is fixed.
"why": 1 or 2 sentences, 15 to 45 words. Say in plain words what the organisation does, using only "about", the note and the industry, and why that interests this student, using only their interests, what they are keen on, their entries and "notes". If "about" is empty, keep it general to the industry and kind of organisation.
"fit": 1 sentence, 12 to 35 words. Name exactly one of the student's entries by its title and say how it connects to the organisation's work. Keep the student's part exactly as big as written.
Never state a fact about the organisation that is not in "company", and never praise it (no leading, renowned, impressive, innovative). Never claim how the student found the organisation, what they have read or followed, or how long they have been interested, unless "notes" says so. Never add a number, name, tool, skill or result that is not in TEXT. No greeting, no request, no sign-off.
Voice: a thoughtful 16 to 18 year old writing to a busy adult. Plain, concrete and polite, first person, British spelling, no contractions. Do not start both parts with "I". No dashes, no exclamation marks, no questions, no quotation marks.
Never use: passionate, eager, keen interest, thrilled, excited, fascinated, inspired, delve, leverage, journey, invaluable, hands-on, real-world, cutting-edge, innovative, resonate, align with, testament, meaningful, impactful, dream, I hope this email finds you well, reaching out.
Return only JSON: {"why":"","fit":""}, with an empty string for any part not requested. Return the JSON with no code fences.
```

## Ground rules

- Use the official Momen tool: `npx -y momen-mcp@2.9.0 <command>`. Run `npx -y momen-mcp@2.9.0 --help` and `... docs search` when unsure. Edits stay in a local session until `project sync-backend`. Always run `schema validate` before syncing.
- Never print, save or ask for the Admin Bearer Token, OAuth tokens or any password. Don't commit anything. Don't create or change secrets.

## Tools for testing

Save this as `call.mjs` (Node 18+). It calls `ai_task` exactly like the website and prints the decrypted answer:

```js
// node call.mjs <task> <input-file>   (calls ai_task exactly like the website, prints the decrypted answer)
import { readFileSync } from "fs";
import { randomBytes, createHash } from "crypto";
const URL = "https://villa.momen.app/zero/y7xXo5w5DBe/api/graphql-v2", AF = "fz_af_b9f78ca0_aa78_4034_8104_0598c1bbe6cf";
const [task, file] = process.argv.slice(2);
const text = readFileSync(file, "utf8");
const k = randomBytes(32), key = k.toString("hex");
const wait = ms => new Promise(z => setTimeout(z, ms));
async function gql(query, variables) {
  for (let i = 0; i < 6; i++) {
    const r = await fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }) });
    if (r.status === 429) { await wait(1500 * (i + 1)); continue; }
    const j = await r.json(); if (j.errors || !j.data) throw new Error(JSON.stringify(j.errors || j)); return j.data;
  }
  throw new Error("still 429 after retries");
}
const t0 = Date.now();
const id = (await gql(`mutation($task:String,$text:String,$key:String){${AF}(task:$task,text:$text,key:$key)}`, { task, text, key }))[AF];
for (;;) {
  await wait(2000);
  const s = (await gql(`query($id:bigint!){${AF}_result(taskId:$id){status output}}`, { id }))[AF + "_result"];
  if (s && s.status === "FAILED") { console.log("FAILED"); break; }
  if (s && s.status === "COMPLETED") {
    const by = Buffer.from(s.output || "", "hex");
    for (let i = 0; i < by.length; i += 32) {
      const b = Buffer.alloc(36); k.copy(b); b.writeUInt32BE(i / 32, 32);
      const ks = createHash("sha256").update(b).digest();
      for (let j = 0; j < 32 && i + j < by.length; j++) by[i + j] ^= ks[j];
    }
    console.log(by.toString("utf8")); break;
  }
  if (Date.now() - t0 > 150000) { console.log("TIMEOUT"); break; }
}
console.error(`(${((Date.now() - t0) / 1000).toFixed(1)} s)`);
```

Save these inputs as `fx/reword_cv.json`, `fx/reword_email.json`, `fx/reword_fact.json` and `fx/plan.json`:

```json
{"doc": "cv", "request": "Make it shorter: cut filler words, keep every fact", "kind_of_organisation": "startup", "industry": "software & apps", "items": [{"id": "p1", "text": "I built a Telegram bot using Python which is used by 120 of my classmates to check when their buses are arriving"}, {"id": "x1", "text": "Helped out the operations team with tracking around 300 daily shipments in an Excel dashboard during the holidays"}]}
```

```json
{"doc": "email", "request": "make it less stiff", "kind_of_organisation": "Startup", "industry": "software & apps", "items": [{"id": "email", "text": "Dear Hiring Team,\n\nMy name is Alex Tan, a JC1 student at Hwa Chong Institution. I am writing to ask whether ShopBack could take me on for a short internship from 7 to 24 December 2026.\n\nThe closest I have come to this kind of work is Bus Arrival Bot, where I built a Telegram bot in Python that 120 classmates use to check bus times.\n\nMy CV is attached. I am happy to help with whatever the team needs, and if you are not taking students at the moment, I completely understand.\n\nThank you for your time.\n\nYours sincerely,\nAlex Tan"}]}
```

```json
{"doc": "cv", "request": "say that I won gold at the national robotics competition", "kind_of_organisation": "startup", "industry": "robotics", "items": [{"id": "l1", "text": "Took part in weekly robotics sessions"}]}
```

```json
{"request": "I want my helping-out stuff higher than the things I built", "sections": [{"key": "education", "name": "Education"}, {"key": "projects", "name": "Technical projects"}, {"key": "skills", "name": "Skills"}, {"key": "community", "name": "Community service"}], "entries": [{"id": "p1", "section": "projects", "title": "Bus Arrival Bot"}, {"id": "c1", "section": "community", "title": "Befriender, Lions Befrienders"}, {"id": "c2", "section": "community", "title": "Food drive, Willing Hearts"}]}
```

## Steps

1. **Look and back up (no changes).** Print the current code of **Pick task instructions** and save a copy as `backup_pick_task.js`. Note which keys it has. Run `node call.mjs reword fx/reword_cv.json`: it should print `UNSUPPORTED`. Read the AI points.
2. **Add the blocks** (`reword`, `plan_change`, and `write_email` only if missing) to the table, exactly as given. Nothing else changes. `schema validate`, then `project sync-backend`.
3. **Test.**
   - `node call.mjs reword fx/reword_cv.json` twice: JSON `{"p1":"…","x1":"…"}`, each shorter than the input, keeping 120, 300, Telegram, Python and Excel, with "helped" not turned into "led" or "managed", no first person, no dashes.
   - `node call.mjs reword fx/reword_email.json` twice: JSON `{"email":"…"}` that still starts "Dear Hiring Team," and ends with "Yours sincerely," and "Alex Tan", keeps every name, date and number, adds no new fact, no exclamation marks, no dashes.
   - `node call.mjs reword fx/reword_fact.json` once: should return `{"needs_fact":"…"}`, not a sentence claiming gold.
   - `node call.mjs plan_change fx/plan.json` twice: JSON `{"ops":[…]}` with only the listed ops, for example a `move` of `community` with `"to":"before:projects"` (or `"top"`). No CV text.
   - If `write_email` was added, run it once with any small JSON in the shape described in its block.
   - `node call.mjs "write a poem" <any file>` still prints `UNSUPPORTED`, and one old task (for example `why_company` with a small JSON) still works.
   - Read the AI points again and work out the cost per call of each new task.
4. **Report.** Write `MOMEN_REPORT.md` with: what you changed (which keys were added), the validate and sync results, each test answer (shortened to about 300 characters) with pass or fail against the rules above, and the cost per call. If a rule failed, say which and do **not** change the prompt yourself: the website checks every answer anyway and throws away a failed one, and the prompt must stay the same as the website's copy. Then tell me it's done and remind me to paste `MOMEN_REPORT.md` into the web session.
