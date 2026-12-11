# Momen update: let `reword` use the student's profile entries (Haiku 5.5)

**How to use this (for you, the owner):**
1. Check there are some AI points left (Momen → project **Manage** → AI points). This job makes about 8 AI calls (about 1,500 points).
2. On your computer, open Terminal in a new empty folder, run `claude`, and paste **everything below the line** as your first message.
3. When it asks, log in to Momen in the browser window it opens. Never paste a token or password into the chat.
4. When it finishes, paste the contents of the `MOMEN_REPORT.md` it writes back into the web session, so the repo can be updated to match.

Until this is done the website still works: the page finds the student's entries by itself, and only AI rewording can't use them yet.

(Earlier briefs, which added `sort_talk`, the **Pick task instructions** node, `write_email`, `reword` and `plan_change`, are in this file's git history. The last one was run on 11 December 2026.)

---

You are updating the Momen AI backend of **Internship Finder**, a static web app that helps Singapore secondary school and JC students write CVs and internship emails. Work carefully and step by step. Stop and ask me before doing anything that is not in these steps.

## What exists now

- Momen project **Internship finder**, exId `y7xXo5w5DBe`, **Free** plan: one AI Agent request at a time (a second one at the same moment fails with 429).
- **AI Agent `internship_helper`**: model **Claude Haiku 5.5**. Inputs `Task`, `Text` and `instructions`.
- **Actionflow `ai_task`** (async), inputs `task`, `text`, `key`. Its first node, **Pick task instructions** (Run Code), holds a table of 13 task blocks and returns the one for `task`.
- **Public API**: `POST https://villa.momen.app/zero/y7xXo5w5DBe/api/graphql-v2`, no token.

## The change

Only the `reword` key in the **Pick task instructions** table changes. Replace its whole block with this text, exactly. Nothing else changes.

```
TEXT is JSON: "doc" ("cv" or "email"), "request" (what a Singapore secondary or JC student asked for, in their words or a short label), "kind_of_organisation" and "industry" it goes to, and "items" (id and text); for "email" also "profile_entries" (the student's own CV entries, title and detail). Rewrite each item as the request asks.
You may only change wording, tone, length and the order of what is already there. Keep every fact, name, number, tool, date and result exactly as written, and never make the student's part sound bigger (helped stays helped, member stays member). Never add a fact, number, name, tool, skill, result, claim or compliment, and never praise an organisation.
For "cv" items: one or two short CV lines, starting with a plain verb where the student did something, no first person (a personal statement stays in the first person).
For "email": keep the greeting line, the sign-off and the signature lines exactly as written, keep it polite and plain, first person, no contractions. The facts in profile_entries are the student's own: when the request asks the email to talk about one of them, you may use it, worded as in the entry.
If the request needs something that is not in the text or in profile_entries (a prize, a number, a role, a task, a skill), do not rewrite: return {"needs_fact":"one short sentence saying what to add to their profile first"}.
British spelling. No clichés (passionate, eager, leverage, spearheaded, dynamic, cutting-edge, results-driven, synergy, thrilled, delighted, journey), no dashes, no exclamation marks.
Return only JSON: {"<id>":"new text"} for the items you changed. Return the JSON with no code fences.
```

What's different: the page now also sends `profile_entries` for emails (the student's own CV entries), so a request like "talk about my DeepLearning.AI course instead" can be done, and `needs_fact` is only for things that are in neither the email nor the entries.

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

Save these inputs as `fx/reword_entry.json`, `fx/reword_stiff.json` and `fx/reword_missing.json`:

```json
{"doc": "email", "request": "replace the bus bot part to talk about the DeepLearning AI course", "kind_of_organisation": "Startup", "industry": "AI", "items": [{"id": "email", "text": "Dear Hiring Team,\n\nMy name is Alex Tan, a JC1 student at Hwa Chong Institution. I am writing to ask whether ShopBack could take me on for a short internship from 7 to 24 December 2026.\n\nThe closest I have come to this kind of work is Bus Arrival Bot, where I built a Telegram bot in Python that 120 classmates use to check bus times.\n\nMy CV is attached. I am happy to help with whatever the team needs, and if you are not taking students at the moment, I completely understand.\n\nThank you for your time.\n\nYours sincerely,\nAlex Tan"}], "profile_entries": [{"title": "Bus Arrival Bot", "detail": "Built a Telegram bot in Python that 120 classmates use to check bus times."}, {"title": "Machine Learning Specialisation, DeepLearning.AI", "detail": "Completed the three-course online specialisation on Coursera and built a small model that sorts recycling photos."}, {"title": "Robotics Club, Vice-President", "detail": "Ran weekly sessions for 30 members."}]}
```

```json
{"doc": "email", "request": "Make it friendlier and less stiff, still polite", "kind_of_organisation": "Startup", "industry": "software & apps", "items": [{"id": "email", "text": "Dear Hiring Team,\n\nMy name is Alex Tan, a JC1 student at Hwa Chong Institution. I am writing to ask whether ShopBack could take me on for a short internship from 7 to 24 December 2026.\n\nThe closest I have come to this kind of work is Bus Arrival Bot, where I built a Telegram bot in Python that 120 classmates use to check bus times.\n\nMy CV is attached. I am happy to help with whatever the team needs, and if you are not taking students at the moment, I completely understand.\n\nThank you for your time.\n\nYours sincerely,\nAlex Tan"}], "profile_entries": [{"title": "Bus Arrival Bot", "detail": "Built a Telegram bot in Python that 120 classmates use to check bus times."}, {"title": "Machine Learning Specialisation, DeepLearning.AI", "detail": "Completed the three-course online specialisation on Coursera and built a small model that sorts recycling photos."}, {"title": "Robotics Club, Vice-President", "detail": "Ran weekly sessions for 30 members."}]}
```

```json
{"doc": "email", "request": "talk about my hackathon win instead", "kind_of_organisation": "Startup", "industry": "software & apps", "items": [{"id": "email", "text": "Dear Hiring Team,\n\nMy name is Alex Tan, a JC1 student at Hwa Chong Institution. I am writing to ask whether ShopBack could take me on for a short internship from 7 to 24 December 2026.\n\nThe closest I have come to this kind of work is Bus Arrival Bot, where I built a Telegram bot in Python that 120 classmates use to check bus times.\n\nMy CV is attached. I am happy to help with whatever the team needs, and if you are not taking students at the moment, I completely understand.\n\nThank you for your time.\n\nYours sincerely,\nAlex Tan"}], "profile_entries": [{"title": "Bus Arrival Bot", "detail": "Built a Telegram bot in Python that 120 classmates use to check bus times."}, {"title": "Machine Learning Specialisation, DeepLearning.AI", "detail": "Completed the three-course online specialisation on Coursera and built a small model that sorts recycling photos."}, {"title": "Robotics Club, Vice-President", "detail": "Ran weekly sessions for 30 members."}]}
```

## Steps

1. **Look and back up (no changes).** Print the current code of **Pick task instructions** and save a copy as `backup_pick_task.js`. Read the AI points.
2. **Replace the `reword` block** with the text above. `schema validate`, then `project sync-backend`.
3. **Test.**
   - `node call.mjs reword fx/reword_entry.json` twice: JSON `{"email":"…"}` that talks about the Machine Learning Specialisation instead of the bus bot, using only words from that entry (no new numbers, names or claims), still starts "Dear Hiring Team," and ends "Yours sincerely," and "Alex Tan", no dashes or exclamation marks.
   - `node call.mjs reword fx/reword_stiff.json` once: a friendlier email with the same facts, visibly reworded.
   - `node call.mjs reword fx/reword_missing.json` once: `{"needs_fact":"…"}` (there is no hackathon in the entries), not an email claiming a win.
   - One old task (for example `plan_change` or `why_company` with a small JSON) still works, and `node call.mjs "write a poem" <any file>` still prints `UNSUPPORTED`.
   - Read the AI points again and work out the cost per call.
4. **Report.** Write `MOMEN_REPORT.md` with: what you changed, the validate and sync results, each test answer (shortened to about 300 characters) with pass or fail against the rules above, and the cost per call. If a rule failed, say which and do **not** change the prompt yourself: the website checks every answer anyway and throws away a failed one. Then tell me it's done and remind me to paste `MOMEN_REPORT.md` into the web session.
