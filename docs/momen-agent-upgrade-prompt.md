# Momen update: cleaner CV wording, tips and statements (4 task blocks, Haiku 5.5)

**How to use this (for you, the owner):**
1. Check there are some AI points left (Momen → project **Manage** → AI points). This job makes about 9 AI calls (about 2,500 points).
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

In the **Pick task instructions** table, replace these **four** whole blocks with the texts below, exactly. Where a text shows `\n` it is the two characters backslash and n, so escape them properly in the code. Change nothing else: not the other nine blocks, the model, the answer limit or the permissions.

### `sort_cv`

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
"role": what the student was (such as Volunteer, Section Leader, Retail Assistant). "org": the company, school group or place. Leave either empty if the CV does not say it. "name": the title of the award or project. "result": the prize or grade. "dates": exactly as written. "points": one item for each bullet or sentence, without repeating the role, org, name or dates and without form labels such as "Achievement:". Split a sentence only where each piece has its own verb and makes sense alone ("took orders, trained 3 new crew"); never leave a piece such as "filing documents" cut off from the sentence it belongs to.
"education": the current school always has its own entry, even if the CV only names it elsewhere. "grades" keeps each subject's name beside its grade.
Put hobbies, and any line that fits nowhere, in "other". Never put contact details, personal particulars, greetings or headings there.
Return only this JSON, with no code fences and no other text: {"name":"","school":"current school","level":"","email":"","phone":"","statement":"personal statement or profile summary","objective":"work experience or career objective","skills":"tools and hard skills, comma separated","languages":"spoken languages, comma separated","soft":"soft skills, comma separated","education":[{"school":"","qualification":"","dates":"","subjects":"","grades":""}],"experience":[{"role":"","org":"","dates":"","points":[""]}],"leadership":[{"role":"","org":"","dates":"","points":[""]}],"community":[{"role":"","org":"","dates":"","points":[""]}],"awards":[{"name":"","result":"","dates":"","points":[""]}],"projects":[{"name":"","dates":"","points":[""]}],"other":[""]}
```

### `coach_cv`

```
TEXT is JSON: a Singapore secondary or JC student's CV entries (id, section, title, detail) and their personal statement. Act as a careful CV coach.
For each entry that could be stronger, return:
"tip": one short, specific question or suggestion for this entry only, asking for something only the student knows (for example what they researched, what the award recognised, what they built in the hours given, how many people it reached, what they personally did). Never repeat the same tip for two entries. Never suggest values or answers.
"title" and "detail": the same entry, tidied. The title names the programme, role or project cleanly, with the organiser or year in brackets if they are given. Change the title only if it is untidy. The detail has one line for each thing done, separated by \n, each starting with a plain verb: never join lines the student kept apart. Write out short forms (ppl, yr, n), use normal capitals, keep the student's own verb when it is clear, and keep what a team did as the team's. Use only words and facts already in the entry. Never add a fact, number, result, tool, skill or claim, and never make the student's part sound bigger. Leave "title" or "detail" empty if it is already good.
Leave out entries that are already strong. Also return "statement": {"tip": ""} with one specific tip for the personal statement, or an empty tip if it is good.
Plain words, British spelling, no clichés, no dashes. Return only JSON: {"<id>": {"tip": "", "title": "", "detail": ""}, "statement": {"tip": ""}}.
```

### `polish_cv`

```
TEXT is JSON: the kind of organisation and the industry a Singapore secondary or JC student's CV is going to, and the student's CV entries (id, section, title, detail). For each entry whose detail could read better for this kind of organisation, rewrite the detail as short CV lines, one for each thing done, separated by \n: start each with a plain, strong verb where the student did something, put first what matters most to this kind of organisation, and cut filler.
Keep every fact, name, number, tool and result exactly as written. Never add a fact, number, tool, skill, result, title or claim, and never make the student's part sound bigger than written (do not turn "helped" into "led"). No clichés (passionate, leverage, spearheaded, dynamic, cutting-edge, results-driven, synergy), no dashes, no first person, British spelling. Leave out entries that already read well.
Return only JSON of the form {"<id>": "new detail"}.
```

### `tailor_statement`

```
TEXT is JSON: the kind of organisation and the industry a Singapore secondary or JC student's CV goes to, the student's personal statement, and their interests. Rewrite the personal statement for this kind of organisation. Keep it to 3 to 5 sentences, about the same length and never more than 120 words, keep the student's own voice and every fact, keep the usual order (who they are, what they have done, what they can offer, what they want from an internship), and bring forward what this kind of organisation looks for (a startup or SME: initiative and range; a large company: reliability and teamwork; a government agency: service and responsibility; a research organisation: curiosity and care).
Use only what is in the statement and the interests. Never add experience, achievements, numbers, skills or qualities the student did not mention, and keep what a team did as the team's ("my team and I"). Never say what an experience shows, means or taught them unless they wrote it. Never name an organisation. First person, plain words, grown-up but not corporate, British spelling. No clichés (passionate, driven, go-getter, leverage, dynamic, fast-paced, eager, keen to), no dashes, no exclamation marks. Return only the statement.
```

What's different: `sort_cv` keeps sentences whole, keeps each grade beside its subject, always lists the current school and puts hobbies in `other`. `coach_cv` and `polish_cv` give one line per thing done. `tailor_statement` never says what an experience shows or taught.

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

`fx/sort_prose.txt`

```
My name is Ethan Goh and I am a Year 4 IP student at Dunman High School. You can reach me at ethan.goh@example.com. I am the vice-chairperson of the History Society, where I organised a heritage trail for 45 juniors in March 2025. During the 2024 December holidays I spent two weeks at my uncle's law firm, Goh & Partners LLC, filing documents and sitting in on two client meetings. I volunteer at Bukit Merah Library on Saturday mornings shelving books. O Level 2023: English A1, E Maths A2, Chemistry B3. Hobbies: baking, reading.
```

`fx/coach.json`

```
{"entries":[{"id":"a1","section":"Experience","title":"part time, KFC (since March 2024)","detail":"take orders\nhandle cash up to $900 a shift\ntrained 3 new crew"},{"id":"a2","section":"Leadership and CCA","title":"futsal team","detail":"we got 3rd in the ITE games 2024"}],"statement":""}
```

`fx/polish.json`

```
{"kind_of_organisation":"Startup or SME","industry":"software & apps","entries":[{"id":"b1","section":"Projects","title":"QueueLah (2025)","detail":"iOS app that shows canteen queue length\n210 downloads, 4.7 stars\nTools: Swift, Firebase"}]}
```

`fx/stmt.json`

```
{"kind_of_organisation":"any organisation (this is the student's main CV)","industry":"","statement":"I am a Sec 5 student at Bedok Green Secondary School. As a sergeant in NPCC, I trained 20 cadets in footdrill. My team and I also came 2nd in the inter unit drill competition. My skills include CapCut and Premiere Pro. I am looking for a short internship where I can see how this kind of work is done day to day, and help where I can.","interests":""}
```

## Steps

1. **Look and back up (no changes).** Print the current code of **Pick task instructions** and save a copy as `backup_pick_task.js`. Read the AI points.
2. **Replace the four blocks** as above. `schema validate`, then `project sync-backend`.
3. **Test**, one call at a time. Every answer except the statement must be JSON, with nothing in it that is not in the input.
   - `node call.mjs sort_cv fx/sort_misled.txt` once: Robotics Club and Student Council in `leadership`, Food from the Heart in `community`, the hospital job shadowing in `experience`, Singapore Youth Festival in `awards`, the homework tracker in `projects`.
   - `node call.mjs sort_cv fx/sort_prose.txt` twice: Dunman High School is in `education`; the law firm is in `experience` with "filing documents" still joined to its sentence, not a point of its own; grades read "English A1, E Maths A2, Chemistry B3"; hobbies are in `other`.
   - `node call.mjs coach_cv fx/coach.json` twice: the KFC `detail`, if given, has three lines separated by a line break; the futsal `detail`, if given, does not say the student alone came 3rd.
   - `node call.mjs polish_cv fx/polish.json` once: more than one line, and every number and tool as written.
   - `node call.mjs tailor_statement fx/stmt.json` once: does not say what an experience shows, means or taught, and the 2nd place stays the team's.
   - `node call.mjs "write a poem" fx/stmt.json` still prints `UNSUPPORTED`.
   - Read the AI points again and work out the cost of the job.
4. **Report.** Write `MOMEN_REPORT.md` with: what you changed, the validate and sync results, each full answer with pass or fail against the rules above, and the points used. If a rule failed, say which and do **not** change the prompts yourself. Then tell me it's done and remind me to paste `MOMEN_REPORT.md` into the web session.
