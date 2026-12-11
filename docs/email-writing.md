# Writing the outreach emails

How Internship Finder writes a student's cold email to each organisation, and the rules that keep it from reading as AI slop. Read this before changing a template, the `write_email` prompt or the checks.

## What the research says

| Finding | Source | What we do with it |
| --- | --- | --- |
| Student cold emails under 100 words got about 12% replies; 100 to 200 words about 2%; 200 to 300 words 0.3% (6,337 emails from 200+ students, Nov 2025 to May 2026; small sample at the short end, vendor study) | [Whali student cold-email study](https://whali.co.uk/blog/cold-email-data-study-students-2026) | Templates aim for 80 to 150 words; the page warns when an email runs long |
| Subjects under 30 characters opened best; "Internship application" is too vague | Whali; [Hunter internship templates](https://hunter.io/templates/networking/internship) | Short, specific subjects: "Short internship: JC1 student (Mar to Apr 2027)" |
| 69% of decision makers are put off when they suspect AI wrote an email; generic emails are easy to spot | Hunter | AI writes only two short parts, which are checked; the rest is plain fixed text; the student reads and approves every email |
| Say why this organisation, with something specific | Hunter; [Polygence](https://polygence.org/blog/how-to-cold-email-professors); [The Forage](https://www.theforage.com/blog/basics/internship-email) | The "why" part reads the organisation's sourced about text; the student can replace it with their own words |
| One clear, small ask, plus an easy "out" ("if you are not taking students at the moment, I completely understand") | Polygence | Every template ends with one ask and an out; "Learn and shadow" asks for even less |
| Researchers: write to one scientist and name the work you read | Polygence | Research organisations always get the "Scientist" email, with a blank the student fills in |
| Tailor to each organisation, be flexible about dates and tasks, follow up after one to two weeks | [NYJC: Find your own attachment](https://ecg.nanyangjc.moe.edu.sg/programmes/edspirience/find-your-own-attachment/) | "School attachment" template says the student is flexible; the tracker offers a follow-up after a week |
| One follow-up lifts replies; more than two doesn't help | Whali (citing Instantly's benchmark) | One follow-up note per email (`followUp()`) |

| Small firms and startups are the likeliest to take a school student; write to the founder or the person who would manage you, lead with one concrete skill or project, link your work rather than pasting it, and make one small ask in under 150 words ("a spare pair of hands") | [Fiveable](https://fiveable.me/guides/get-an-internship-with-a-cold-email); [HotHawk](https://hothawk.ai/blog/cold-email/cold-email-for-internship); [WeWork](https://www.wework.com/ideas/?p=5984); [Yale sample cold emails](https://ocs.yale.edu/resources/summer-experience-award-sample-cold-emails/) | "Offer to help" template: fit first, offers to help with whatever the team needs, links the student's site or GitHub |
| The smallest ask is an informational chat of 15 to 30 minutes at the person's convenience; say who you are and what you want to learn | [Pepperdine](https://seaver.pepperdine.edu/career-services/students/networking/networkingstrategies.htm); [Harvard tip sheet](https://cso.gse.harvard.edu/resource/infointerviewingtipsheetpdf); [Northeastern](https://careers.northeastern.edu/article/informational-interviewing) | "Quick chat first" template: asks for fifteen minutes (a call or a reply), with the internship as a later possibility |
| Managers recognise an email sent to many companies | Hunter | A student's own template must keep a part written for each organisation (`{why}`); the editor warns and asks twice before saving one without it |

Treat the numbers as directional: most come from companies that sell email tools.

## The templates (`MT` in `index.html`)

Each template is fixed sentences plus two **slots**:

- **why**: why this organisation (1 or 2 sentences).
- **fit**: one of the student's entries and how it connects to the organisation's work (1 sentence).

| Key | Name | Aim | Suggested when (`tplRec()`) | Shape |
| --- | --- | --- | --- | --- |
| `short` | Short and direct | 90 to 130 words | default | who I am + the ask with dates → why → fit → CV attached + the out → thanks |
| `proj` | Project first | 110 to 150 | (picked by the student) | who I am + fit → why → the ask, CV, the out |
| `shadow` | Learn and shadow | 80 to 120 | Sec 1 to 3, or fewer than two entries with details | who I am + why → asks to shadow for a day or two, or a short chat + fit → CV, the out |
| `school` | School attachment | 100 to 150 | `profile.programme` is filled | names the school's programme and its document, flexible on dates and tasks |
| `sci` | Scientist | 100 to 150 | always for research organisations (`isRes`) | the student says which paper or project they read; asks to join the group; asks for advice as the out |
| `help` | Offer to help | 80 to 135 | (picked by the student) | who I am + fit → why (short) → offers to help with whatever the team needs for a few weeks, links the student's site or GitHub → CV, the out |
| `chat` | Quick chat first | 75 to 120 | (picked by the student) | who I am + why (short) → asks for fifteen minutes (a call or a reply by email) → fit, CV, open to an internship later → the out |
| `long` | Detailed template | 170 to 260 | (picked by the student) | built from the owner's email, lightly cleaned: who I am, school programme and dates → "I found X online and decided to write directly" + why → up to six of the student's entries as bullet points → what they hope to see → resume and school document → thanks |

"Detailed template" is built from the owner's own email (it was briefly called "Your template"; the key stays `long` so saved picks still work). Lines the checks would flag were reworded plainly: "inspired to email directly" → "decided to write directly", "genuinely exciting" → the checked why part, "Over the past two years, I have built a strong foundation" → "I have built a foundation" (the profile may not show two years), "eager to channel this drive … invaluable start to that journey" → "I would like to see how this work is done in a real workplace for the first time, and a short internship at X would be a good place to start."

### A student's own template (`S.mail.own`, key `own:<id>`)

"+ Use my own email" (last card in the picker, or "Add my own…" in any Template select) opens `msOwn`. The student pastes an email they wrote, or chooses a Word, PDF or text file (`fileText`), and optionally names the organisation it was written for. `ownFrom()` turns it into a template by rules only (nothing is sent anywhere): a "Subject:" line (or a short first line followed by a blank line) becomes the subject; the "Dear/Hi/Hello" line becomes `{greeting}`; the last sign-off line ("Yours sincerely", "Best regards", "Thank you", …) to the end becomes `{signature}`; the student's name, school, level, dates, programme and "keen on" become tokens; and the organisation's name (typed, or the longest listed organisation found in the text) becomes `{company}`.

Tokens (`OWNT`): `{greeting}`, `{company}`, `{why}`, `{fit}`, `{name}`, `{level}`, `{school}`, `{dates}`, `{programme}`, `{interest}`, `{signature}`. The editor has chips that insert one at the cursor, and two buttons that turn the selected text into `{why}` ("This part is about the organisation") or `{fit}` ("This part is about my project"). A live preview shows the email for the first selected organisation. `ownWarn()` lists problems before saving: no `{why}` (saving asks twice), no `{company}`, the original organisation's name still there, no greeting or sign-off, unknown tokens, over 250 words, stock phrases. `{why}` and `{fit}` are filled exactly as in the built-in templates (and AI is only asked for the slots the template uses, `tplSlots`). Up to five own templates; each shows in the picker with Edit, and can be deleted (organisations using it go back to Short and direct).

Where each slot comes from, in order:

1. The student's own words (`A.why`, "Why X, in your words"). Always wins; the AI is not asked for "why" then.
2. The AI (`write_email`), if it passed every check (`A.ai`).
3. Rules: `coBits(c)` (the sourced about text reworded; see `coPara` in CLAUDE.md) for "why", `ruleFit(c)` for "fit".

The shared line (`S.shared`, "A line about you, added to every email") follows the "why" part.

## Writing rules (for templates, the prompt and anything new)

- **Length:** a busy adult reads it in under a minute. 80 to 150 words, except `long` and a student's own template.
- **One ask**, stated plainly, with dates if the student gave them; then an out.
- **Specific, not flattering:** say what the organisation does (from the sourced text) and why that matters to this student. Never praise it ("leading", "renowned", "impressive", "innovative").
- **Only true facts:** about the organisation, only what the listing and its sourced about text say; about the student, only what their profile says. No new numbers, names, tools, awards or claims. Never claim how the student found the organisation, or how long they have been interested.
- **Plain voice of a careful 16 to 18 year old:** first person, British spelling, no contractions in the formal tone, no dashes, no exclamation marks, no questions in the slots.
- **No stock phrases.** Banned in the AI slots and flagged anywhere in the email (`EMAIL_SLOP`, built on `AI_SLOP` / `OBJ_SLOP`): passionate, eager, keen to, excited, thrilled, fascinated, inspired, delve, leverage, journey, invaluable, hands-on, real-world, cutting-edge, innovative, resonate, align with, testament, meaningful, impactful, dream, truly, deeply, admire, "I hope this email finds you well", "reaching out", and the rest of the list in the code. A word the student used themselves, or that is in the organisation's about text, is not flagged.

## The pipeline

1. **Pick a template** (`msPick`): previews built from the student's own profile and their first selected organisation; one is suggested (`tplRec`). "Use this for all n" sets `S.mail.tpl`; each email can switch later (`A.tpl`, the Template select).
2. **Write** (`mlRun`, `mlOne`): for each selected organisation with no AI parts yet (`mlNeed`: not research, not edited by hand, AI available), one `write_email` call with `mlInputs(c)`: company name, kind, industry, sourced about text and note; student level, interests, keen and their three best entries for this organisation (`topEnts`); the student's notes; the slots needed. Calls go one at a time through the existing queue (`momenTask` → `mGql`). The writing screen (`msGen`) shows progress, time left and how many parts passed the checks.
3. **Check** (`mlCheck`): each slot is thrown away if it is empty, the wrong length (why 12 to 55 words and at most 2 sentences; fit 8 to 42 words and 1 sentence), has a dash, exclamation mark, question or quotation mark, has a greeting or "I am writing", has a stock phrase not in the input, has a number, capitalised name, tool-like word or claim not in the input (`newFacts`), has a number not in the profile (`strayNumbers`), or (fit) names none of the student's entries. A failed slot uses the rule sentence instead, and the reason is kept in `A.ai.rej`.
4. **Review** (`msView`): an inbox of every selected organisation grouped as Needs you (problems or no contact), Ready to check and Approved. The part written for the organisation is highlighted with where it came from. Beside it: template, tone, the checks (`msChecks`: length against the template's aim, numbers, blanks, stock phrases), the student's own "why", the shared line. Approve and next (or the A key; J and K move), Edit the text, Rewrite with AI (one call, a new `variant`), Start again from the template.
5. **Send:** unchanged. The batch page's send queue (`#batch`, step 3), opened from "Next: send them".

Nothing is ever sent without the student pressing send, and an edited email is never rewritten.

## Momen and cost

- Task `write_email` runs on the existing agent `internship_helper`, **Claude Haiku 5.5**. No other model or agent.
- Measured on 11 Dec 2026: about 150 to 400 AI points per email (0.09 per input token, 0.43 per output token; the counter readings of about 420 and 913 a call included other traffic, so they are upper limits). That is about 15,000 to 40,000 points for a student's 100 emails, and each "Rewrite with AI" is one more call. A $10 top-up (6,000,000 points) covers about 15,000 to 40,000 emails. To keep it down, the page sends only the first two sentences of the about text (at most 60 words) and caps each entry's detail at 40 words; the checks still compare against the full texts.
- To add it to the live backend, run `docs/momen-agent-upgrade-prompt.md` once in Claude Code on the owner's computer. Until then Momen answers `UNSUPPORTED`, the page remembers that for an hour (`NO_TASK`) and writes every part by rule.
- The prompt lives in four places, kept word for word: `WRITE_EMAIL_PROMPT` in `index.html`, `SYSTEM` in `worker/ai-worker.js`, the System prompt block in `docs/momen-setup.md`, and the **Pick task instructions** table in Momen.

## Adding or changing a template

1. Add an entry to `MT` (`n` name, `best` one line on when to use it, `w` [low, high] word aim, `make(c, x)` returning `{subject, body: [paragraphs]}`), using `whyS(c, "short" | "mid" | "long")`, `fitS(c)` and the fields of `mctx(c)` (`hi` greeting, `me`, `lv`, `sch`, `co`, `dt` dates, `keen`, `bye`, `sig`).
2. Add its key to `MTK` (the picker order) and, if it should be suggested, to `tplRec()`.
3. Keep to the writing rules above: one ask, an out, no stock phrases in fixed text (the checks flag them), placeholders in `[brackets]` only for things the student must write (they block approval).
4. Check it in the picker with a full profile and an empty one, for a startup, a government agency (official form), a research organisation and an organisation with no about text.
5. Update the table above and CLAUDE.md.
