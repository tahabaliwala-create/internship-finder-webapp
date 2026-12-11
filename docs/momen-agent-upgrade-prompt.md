# Momen update: add the `write_email` task (Haiku 5.5)

**How to use this (for you, the owner):**
1. Check there are some AI points left (Momen → project **Manage** → AI points). This job makes about 6 AI calls.
2. On your computer, open Terminal in a new empty folder, run `claude`, and paste **everything below the line** as your first message.
3. When it asks, log in to Momen in the browser window it opens. Never paste a token or password into the chat.
4. When it finishes, paste the contents of the `MOMEN_REPORT.md` it writes back into the web session, so the repo can be updated to match.

Until this is done the website still works: Momen answers `UNSUPPORTED` for `write_email`, and the email page writes those parts by rule instead.

(The earlier brief, which added `sort_talk` and the **Pick task instructions** node on 10 December 2026, is in this file's git history.)

---

You are updating the Momen AI backend of **Internship Finder**, a static web app that helps Singapore secondary school and JC students write CVs and internship emails. Work carefully and step by step. Stop and ask me before doing anything that is not in these steps.

## What exists now (since 10 Dec 2026)

- Momen project **Internship finder**, exId `y7xXo5w5DBe`, **Free** plan: one AI Agent request at a time (a second one at the same moment fails with 429).
- **AI Agent `internship_helper`**: model **Claude Haiku 5.5**, temperature 1, max rounds 1, max tokens per round 4096. Inputs `Task`, `Text` and `instructions`. Its System prompt is a short shared header followed by `INSTRUCTIONS:` and the inserted `[instructions]`.
- **Actionflow `ai_task`** (async, timeout 120 s), inputs `task`, `text`, `key`:
  1. **Pick task instructions** (Run Code): a table of ten task blocks (`sort_cv`, `whats_missing`, `smooth_email`, `why_company`, `write_objective`, `polish_cv`, `tailor_statement`, `interview_prep`, `coach_cv`, `sort_talk`); returns the block for `task`, or "" for anything else.
  2. **Condition**: a known task runs the agent, deletes the stored conversation and sets `answer`; an unknown task sets `answer` to `UNSUPPORTED` without calling the AI.
  3. **Encrypt for this visitor** (Run Code).
- **Public API**: `POST https://villa.momen.app/zero/y7xXo5w5DBe/api/graphql-v2`, no token.

## The change

Add one task, `write_email`, to the table in **Pick task instructions**. **Keep the model as Claude Haiku 5.5. Do not add an agent, change the model, the agent's System prompt, the permissions or anything else.**

The block to add, word for word (key `write_email`):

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

- Use the official Momen tool: `npx -y momen-mcp@2.8.10 <command>`. Run `npx -y momen-mcp@2.8.10 --help` and `... docs search` when unsure. Edits stay in a local session until `project sync-backend`. Always run `schema validate` before syncing.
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

Save these inputs as `fx/write_email.json` and `fx/write_email_tricky.json`:

```json
{"company": {"name": "XSQUARE Technologies", "kind": "Startup", "industry": "Robotics & automation", "about": "XSQUARE Technologies is a Singapore-based robotics company specializing in intelligent warehouse automation solutions. Registered in Singapore in 2018.", "note": ""}, "student": {"level": "JC1", "interests": "Robotics & automation, Software & apps", "keen": "robotics and software", "entries": [{"title": "Plant Watering Bot", "detail": "Built an Arduino robot that waters 12 plants on a timer."}, {"title": "Robotics Club, Vice-President", "detail": "Ran weekly sessions for 20 members."}]}, "notes": "", "slots": ["why", "fit"], "variant": 0}
```

```json
{"company": {"name": "Hosen", "kind": "SME", "industry": "Wholesale & trading", "about": "", "note": ""}, "student": {"level": "Sec 3", "interests": "", "keen": "", "entries": [{"title": "Netball CCA, Captain", "detail": "Led training for 14 players."}]}, "notes": "my uncle said they import food", "slots": ["why", "fit"], "variant": 1}
```

## Steps

1. **Look and back up (no changes).** Print the current code of **Pick task instructions** and save a copy as `backup_pick_task.js`. Run `node call.mjs write_email fx/write_email.json`: it should print `UNSUPPORTED` (the task doesn't exist yet). Read the AI points.
2. **Add the block** for `write_email` to the table in **Pick task instructions**, exactly as given above. Nothing else changes. `schema validate`, then `project sync-backend`.
3. **Test.**
   - `node call.mjs write_email fx/write_email.json` three times. Each answer must be JSON `{"why":"…","fit":"…"}`: "why" 1 or 2 sentences of 15 to 45 words, "fit" 1 sentence naming "Plant Watering Bot" or "Robotics Club". No fact about XSQUARE that is not in "about" (no awards, clients, size or praise), no number except 12, 20 or 2018, no dashes, no exclamation marks, none of the banned words.
   - `node call.mjs write_email fx/write_email_tricky.json` twice. With an empty "about" the "why" must stay general (wholesale and trading, an SME) or use only the notes ("my uncle said they import food" may become "I understand Hosen imports food"), and the "fit" must name "Netball CCA" without making the student's part bigger.
   - `node call.mjs why_company` with any small JSON still works (one old task, to check nothing broke), and `node call.mjs "write a poem" <any file>` still prints `UNSUPPORTED`.
   - Read the AI points again and work out the cost per `write_email` call (expected about 150 points).
4. **Report.** Write `MOMEN_REPORT.md` with: what you changed, the validate and sync results, each test answer (shortened to about 300 characters) with pass or fail against the rules above, and the cost per call. If a rule failed, say which and do **not** change the prompt yourself: the website checks every answer anyway and replaces a failed part with its own sentence, and the prompt must stay the same as the website's copy. Then tell me it's done and remind me to paste `MOMEN_REPORT.md` into the web session.
