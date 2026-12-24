# Momen update: better CV sorting (`sort_cv`, Haiku 5.5)

**How to use this (for you, the owner):**
1. Check there are some AI points left (Momen → project **Manage** → AI points). This job makes about 8 AI calls (about 4,000 points).
2. On your computer, open Terminal in a new empty folder, run `claude`, and paste **everything below the line** as your first message.
3. When it asks, log in to Momen in the browser window it opens. Never paste a token or password into the chat.
4. When it finishes, paste the contents of the `MOMEN_REPORT.md` it writes back into the web session, so the repo can be updated to match.

Until this is done CV import still works: the page reads both the old and the new kind of answer.

(Earlier briefs are in this file's git history.)

---

You are updating the Momen AI backend of **Internship Finder**, a static web app that helps Singapore secondary school and JC students write CVs and internship emails. Work carefully and step by step. Stop and ask me before doing anything that is not in these steps.

## What exists now

- Momen project **Internship finder**, exId `y7xXo5w5DBe`, **Free** plan: one AI Agent request at a time (a second one at the same moment fails).
- **AI Agent `internship_helper`**: model **Claude Haiku 5.5**. Inputs `Task`, `Text` and `instructions`.
- **Actionflow `ai_task`** (async), inputs `task`, `text`, `key`. Its first node, **Pick task instructions** (Run Code), holds a table of 13 task blocks and returns the one for `task`.
- **Public API**: `POST https://villa.momen.app/zero/y7xXo5w5DBe/api/graphql-v2`, no token.

## The change

In the **Pick task instructions** table, replace the whole `sort_cv` block with this text, exactly:

```
Read the student's CV in TEXT and sort it into JSON. Copy every fact exactly as written. Do not add, infer, improve or summarise anything. Use empty strings or empty arrays when something is missing.
The CV may be messy: headings can be missing, unusual or wrong, and text can be run together, in tables or out of order. Go through it from top to bottom, one activity at a time. Every separate activity is its own entry: never join two, never list one twice, never leave a line out.
Choose each entry's section by what it says, even when the heading above it says something else:
"experience": jobs, internships, work attachments, job shadowing, freelance work, paid tutoring, helping in a family business.
"leadership": CCAs, uniformed groups, sports teams, clubs, student council, prefects, class posts and any other school role, member or leader.
"community": volunteering, VIA, community service, charity and fundraising work.
"awards": competitions, prizes, medals, scholarships, certificates, courses and programmes completed.
"projects": things the student built, designed, researched, wrote or ran on their own, also when made for a competition or for school.
Split each entry into parts, using the CV's own words:
"role": what the student was (such as Volunteer, Section Leader, Retail Assistant). "org": the company, school group or place. Leave either empty if the CV does not say it. "name": the title of the award or project. "result": the prize or grade. "dates": exactly as written. "points": one item for each thing done, one for each bullet or sentence, without repeating the role, org, name or dates.
Put a line in "other" only if it fits nowhere, never contact details or headings.
Return only this JSON, with no code fences and no other text: {"name":"","school":"current school","level":"","email":"","phone":"","statement":"personal statement or profile summary","objective":"work experience or career objective","skills":"tools and hard skills, comma separated","languages":"spoken languages, comma separated","soft":"soft skills, comma separated","education":[{"school":"","qualification":"","dates":"","subjects":"","grades":""}],"experience":[{"role":"","org":"","dates":"","points":[""]}],"leadership":[{"role":"","org":"","dates":"","points":[""]}],"community":[{"role":"","org":"","dates":"","points":[""]}],"awards":[{"name":"","result":"","dates":"","points":[""]}],"projects":[{"name":"","dates":"","points":[""]}],"other":[""]}
```

What's different: each entry now comes back in separate parts (role, org, dates, points) instead of one title and one lump of text, each section is defined, and lines that fit nowhere go in `other`.

**Only if** the `reword` block in the table does not mention `profile_entries` (an earlier update that may not have been run), replace that block too, with this text, exactly:

```
TEXT is JSON: "doc" ("cv" or "email"), "request" (what a Singapore secondary or JC student asked for, in their words or a short label), "kind_of_organisation" and "industry" it goes to, and "items" (id and text); for "email" also "profile_entries" (the student's own CV entries, title and detail). Rewrite each item as the request asks.
You may only change wording, tone, length and the order of what is already there. Keep every fact, name, number, tool, date and result exactly as written, and never make the student's part sound bigger (helped stays helped, member stays member). Never add a fact, number, name, tool, skill, result, claim or compliment, and never praise an organisation.
For "cv" items: one or two short CV lines, starting with a plain verb where the student did something, no first person (a personal statement stays in the first person).
For "email": keep the greeting line, the sign-off and the signature lines exactly as written, keep it polite and plain, first person, no contractions. The facts in profile_entries are the student's own: when the request asks the email to talk about one of them, you may use it, worded as in the entry.
If the request needs something that is not in the text or in profile_entries (a prize, a number, a role, a task, a skill), do not rewrite: return {"needs_fact":"one short sentence saying what to add to their profile first"}.
British spelling. No clichés (passionate, eager, leverage, spearheaded, dynamic, cutting-edge, results-driven, synergy, thrilled, delighted, journey), no dashes, no exclamation marks.
Return only JSON: {"<id>":"new text"} for the items you changed. Return the JSON with no code fences.
```

Nothing else changes. In particular the agent's answer limit stays as it is, unless a test answer below is cut off before its last `}`: then stop and tell me.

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

`fx/sort_misled.txt`

```
MUHAMMAD IRFAN
irfan@example.com

WORK EXPERIENCE
Robotics Club President (2024 - 2025)
- Led 20 members and ran weekly build sessions
- Got the club a $500 grant
Food from the Heart volunteer
- Packed 300 food bags in December 2024
Job shadowing at Tan Tock Seng Hospital, Jun 2025
- Followed a physiotherapist for 5 days and took notes

ACHIEVEMENTS
Student Council, Welfare Head
- Planned Teachers' Day for 1200 students
Singapore Youth Festival 2024 - Certificate of Accomplishment
Built a homework tracker app in Flutter used by 35 classmates

EDUCATION
Anderson Serangoon Junior College, 2025 - 2026
H2 Biology, H2 Chemistry, H2 Mathematics, H1 Economics
```

`fx/sort_runon.txt`

```
Jia Wen Lim jiawen@example.com 91234567 Sec 4 Bukit View Secondary School. Vice captain of netball team, trained juniors twice a week and planned the friendly match with 3 schools. Helped at my aunt's bakery during June 2025, served customers and packed orders. VIA at Lions Home for the Elders, played games with residents, 40 hours. Won silver in National Science Challenge 2024. Made a water sensor with Arduino for the challenge that beeps when the tank is low. Can use Canva, Python, Excel. Speak English, Mandarin.
```

`fx/sort_orgfirst.txt`

```
Priya Nair | priya@example.com

What I've done
The Straits Times Schools Desk
Student Correspondent
Mar 2024 to Nov 2024
* Wrote 6 articles
* Interviewed two principals
Popular Bookstore
Part-time Retail Assistant
Dec 2023
* Restocked shelves and ran the till

School life
Debate Society
Secretary, 2024
* Kept minutes and booked rooms for 30 sessions

Giving back
Reading buddies, Jurong Regional Library, 2023, read to 8 children weekly

Hobbies: chess
```

## Steps

1. **Look and back up (no changes).** Print the current code of **Pick task instructions** and save a copy as `backup_pick_task.js`. Read the AI points.
2. **Replace the block (or blocks)** as above. `schema validate`, then `project sync-backend`.
3. **Test**, one call at a time. Every answer must be JSON with the new parts (`role`, `org`, `dates`, `points`), with nothing in it that is not in the input.
   - `node call.mjs sort_cv fx/sort_misled.txt` twice: Robotics Club and Student Council in `leadership`, Food from the Heart in `community`, the hospital job shadowing in `experience`, Singapore Youth Festival in `awards`, the homework tracker in `projects`. Robotics Club has two points.
   - `node call.mjs sort_cv fx/sort_runon.txt` twice: netball in `leadership`, the bakery in `experience`, Lions Home in `community`, the National Science Challenge in `awards`, the water sensor in `projects`.
   - `node call.mjs sort_cv fx/sort_orgfirst.txt` once: two `experience` entries with role and org the right way round and their dates, Debate Society in `leadership`, the library in `community`, "Hobbies: chess" in `other`.
   - One other task (for example `why_company` with a small JSON) still works, and `node call.mjs "write a poem" <any file>` still prints `UNSUPPORTED`.
   - Read the AI points again and work out the cost per `sort_cv` call.
4. **Report.** Write `MOMEN_REPORT.md` with: what you changed (and whether `reword` needed it), the validate and sync results, each full `sort_cv` answer with pass or fail against the rules above, and the cost per call. If a rule failed, say which and do **not** change the prompt yourself. Then tell me it's done and remind me to paste `MOMEN_REPORT.md` into the web session.
