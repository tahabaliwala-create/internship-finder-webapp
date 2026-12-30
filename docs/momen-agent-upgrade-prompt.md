# Momen update: shorter statements and fewer tips (3 task blocks, Haiku 5.5)

**How to use this (for you, the owner):**
1. Check there are some AI points left (Momen → project **Manage** → AI points). This job makes about 6 AI calls (about 1,000 points).
2. On your computer, open Terminal in a new empty folder, run `claude`, and paste **everything below the line** as your first message.
3. When it asks, log in to Momen in the browser window it opens. Never paste a token or password into the chat.
4. When it finishes, paste the contents of the `MOMEN_REPORT.md` it writes back into the web session, so the notes can be updated.

The website works before and after this update.

(Earlier briefs are in this file's git history.)

---

You are updating the Momen AI backend of **Internship Finder**, a static web app that helps Singapore secondary school and JC students write CVs and internship emails. Work carefully and step by step. Stop and ask me before doing anything that is not in these steps.

## What exists now

- Momen project **Internship finder**, exId `y7xXo5w5DBe`, **Free** plan: one AI Agent request at a time (a second one at the same moment fails).
- **AI Agent `internship_helper`**: model **Claude Haiku 5.5**. Inputs `Task`, `Text` and `instructions`.
- **Actionflow `ai_task`** (async), inputs `task`, `text`, `key`. Its first node, **Pick task instructions** (Run Code), holds a table of 13 task blocks and returns the one for `task`.
- **Public API**: `POST https://villa.momen.app/zero/y7xXo5w5DBe/api/graphql-v2`, no token.

## The change

In the **Pick task instructions** table, replace these **three** whole blocks with the texts below, exactly. Where a text shows `\n` it is the two characters backslash and n, so escape them properly in the code. If a block in the table ends with the extra line "Return the JSON with no code fences.", keep that line. Change nothing else: not the other ten blocks, the model, the answer limit or the permissions.

### `coach_cv`

```
TEXT is JSON: a Singapore secondary or JC student's CV entries (id, section, title, detail) and their personal statement. Act as a careful CV coach.
For each entry that is unclear or untidy, return:
"tip": only if the entry does not say what the student did, one short, specific question asking what they did. Otherwise leave it empty. Give at most 3 tips in total, for the entries that are hardest to understand. Never ask for numbers, hours, how many people, results, what they learnt or more detail: a short, clear line is enough. Never ask about awards or plain CCA membership. Never suggest values or answers.
"title" and "detail": the same entry, tidied. The title names the programme, role or project cleanly, with the organiser or year in brackets if they are given. Change the title only if it is untidy. The detail has one line for each thing done, separated by \n, each starting with a plain verb: never join lines the student kept apart. Write out short forms (ppl, yr, n), use normal capitals, keep the student's own verb when it is clear, and keep what a team did as the team's. Use only words and facts already in the entry. Never add a fact, number, result, tool, skill or claim, and never make the student's part sound bigger. Leave "title" or "detail" empty if it is already good.
Leave out entries that are already clear. Also return "statement": {"tip": ""}: a tip only if the personal statement has a mistake, a cliché or more than 80 words. Never ask for more in it.
Plain words, British spelling, no clichés, no dashes. Return only JSON: {"<id>": {"tip": "", "title": "", "detail": ""}, "statement": {"tip": ""}}.
```

### `tailor_statement`

```
TEXT is JSON: the kind of organisation and the industry a Singapore secondary or JC student's CV goes to, the student's personal statement, and their interests. Rewrite the personal statement for this kind of organisation. Keep it to 2 or 3 short sentences, no longer than it is now and never more than 60 words, keep the student's own voice and every fact, and bring forward what this kind of organisation looks for (a startup or SME: initiative and range; a large company: reliability and teamwork; a government agency: service and responsibility; a research organisation: curiosity and care). If the statement is longer than 60 words, keep who they are, what they like doing and their strongest example.
Use only what is in the statement and the interests. Never add experience, achievements, numbers, skills or qualities the student did not mention, and keep what a team did as the team's ("my team and I"). If the statement does not say what they want from an internship, do not add it: the app adds that line itself. Never say what an experience shows, means or taught them unless they wrote it. Never name an organisation. First person, plain words, grown-up but not corporate, British spelling. No clichés (passionate, driven, go-getter, leverage, dynamic, fast-paced, eager, keen to), no dashes, no exclamation marks. Return only the statement.
```

### `whats_missing`

```
TEXT holds the student's CV entries as JSON. For up to 3 entries that do not say what the student did, ask ONE short question each about what they did. Never ask for numbers, hours, results or more detail. If every entry is clear, say so in one line. Never suggest facts, numbers or skills. Never rewrite the entries. Plain text, one line per question, starting with the entry title.
```

What's different: tips only for entries that don't say what the student did, at most three, and never asking for numbers, results or more detail. The statement is 2 or 3 short sentences.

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

Save these inputs (made-up people):

`fx/coach.json`

```
{"entries":[{"id":"a1","section":"Projects","title":"Science fair thing (2025)","detail":""},{"id":"a2","section":"Projects","title":"Homework Bot (2025)","detail":"Built a Telegram bot in Python that posts the day's homework"},{"id":"a3","section":"Leadership and CCA","title":"Badminton (2024 to 2025)","detail":"Member"},{"id":"a4","section":"Community service","title":"beach clean up","detail":"picked up litter w my class"},{"id":"a5","section":"Key achievements and programmes","title":"Edusave Merit Bursary (2024)","detail":""}],"statement":"I am a JC1 student who likes building small apps."}
```

`fx/stmt.json`

```
{"kind_of_organisation":"Startup or SME","industry":"software & apps","statement":"I am a JC2 student at Riverstone Junior College taking Computing, Maths and Physics. I am most interested in software that solves everyday problems, and I built a bus arrival bot that about 300 people use each month. I also lead the robotics club, where I plan sessions for juniors. My team and I came 2nd in a school robotics competition. I enjoy finding out how things work and I like to share what I find with my classmates after school.","interests":"Software & apps"}
```

`fx/short.json`

```
{"kind_of_organisation":"Large company","industry":"banks & lending","statement":"I am a Sec 3 student at Greenfield Secondary School, and I am interested in computers and games. I made a quiz game in Scratch for class.","interests":"Software & apps"}
```

## Steps

1. **Look and back up (no changes).** Print the current code of **Pick task instructions** and save a copy as `backup_pick_task.js`. Read the AI points.
2. **Replace the three blocks** as above. `schema validate`, then `project sync-backend`.
3. **Test**, one call at a time. Nothing may appear in an answer that is not in the input.
   - `node call.mjs coach_cv fx/coach.json` twice: JSON; at most three tips; a tip for `a1`; no tip for `a2`, `a3` or `a5`; no tip asks for a number, how many people, how long, a result or more detail; the statement tip is empty.
   - `node call.mjs tailor_statement fx/stmt.json` once: 2 or 3 sentences, 60 words or fewer, the 2nd place (if kept) stays the team's, and nothing about what the student wants from an internship.
   - `node call.mjs tailor_statement fx/short.json` once: no longer than the input (a few words either way is fine), nothing added.
   - `node call.mjs whats_missing fx/coach.json` once: at most three short questions, none asking for numbers or results.
   - `node call.mjs "write a poem" fx/stmt.json` still prints `UNSUPPORTED`.
   - Read the AI points again and work out the cost of the job.
4. **Report.** Write `MOMEN_REPORT.md` with: what you changed, the validate and sync results, each full answer with pass or fail against the rules above, and the points used. If a rule failed, say which and do **not** change the prompts yourself. Then tell me it's done and remind me to paste `MOMEN_REPORT.md` into the web session.
