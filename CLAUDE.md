# CLAUDE.md

Guidance for working on Internship Finder, a static web app that helps Singapore secondary school and JC students find companies, tailor a CV of up to two pages by organisation type and industry, draft a per-company outreach email and track applications.

## Stack and running

- Plain HTML, CSS and vanilla JavaScript. No framework, no bundler, no `package.json`, no tests.
- Serve locally with `python3 -m http.server 8000` and open http://localhost:8000 (or open `index.html` directly).
- Loaded from CDNs at runtime: Google Fonts (Roboto Mono for headings, Public Sans for body), TensorFlow.js 4.22.0 (jsDelivr), jsPDF 2.5.1 (cdnjs, only when a PDF is made), pdf.js 3.11.174 and Mammoth 1.6.0 (jsDelivr, only when a CV file is imported).
- The page is also designed to run as a **Claude artifact**. It checks for `window.claude.use("sample")` (AI calls) and `window.claude.use("downloads")` (saving files). When `window.claude` is missing (the public site), CV import sorting, "What's missing?", "Draft it with AI" and "Smooth the wording" use the Momen backend instead (see `momenTask` below); the help chat and PDF download are hidden, and "Copy CV text" is shown instead. Keep all paths working, including Momen being unreachable (fall back to rules / hide nothing else).

## Files

| File | Contents |
| --- | --- |
| `index.html` | Everything: CSS in `<style>`, markup shell, and one `<script>` with all logic (~400 lines, dense one-line style) |
| `companies.js` | `window.SOURCES`, `window.GOV_DEFAULT_LINK`, `window.RAW` (pipe-delimited rows keyed by source), `window.SX_SECTORS` |
| `companies2.js` | Adds more `SOURCES` and `window.RAW2` (grouped names) |
| `companies3.js` | Third batch (Dec 2026): more `SOURCES` and appends to `window.RAW2`: SMEs, startups, social enterprises, law firms, charities, designers, games studios and more, balanced by industry |

Script load order matters: `companies.js`, then `companies2.js`, then `companies3.js` (it appends to `RAW2`, so it must come after `companies2.js`), then the inline script.

## Data format

**`RAW.<sourceKey>`** (template string, one row per line):
`Name|industry|type|note|applyLink(optional)`

- `RAW.sx` (SGX-listed) is special: `TradingName|sectorCode` or `TradingName|sectorCode|industry` when the company's industry differs from its sector's default. The sector code maps through `SX_SECTORS` to `[subcategory, label]`, and the type is always `X`.
- Government rows (`G`) without an apply link get `GOV_DEFAULT_LINK` (Careers@Gov).

**`RAW2`** (array of groups): `{s: sourceKey, i: industry, t: type, n: note, v: "Name ; Name ; ..."}`. Names are split on `" ; "`, trailing `Pte Ltd` / `Ltd` / `Limited` / `Inc` is stripped, and any name whose slug already exists is skipped (dedupe by `slug(name)`).

**Main categories and subcategories.** `c.ind` is always a **subcategory** key from `IND` in `index.html`. `FIELD` groups them into eight main categories (`FK`):

| Main (`FK`) | Subcategory keys |
| --- | --- |
| `tech` Tech | `tech` software & apps, `ai`, `cyber`, `games`, `telecom` |
| `eng` Engineering | `build` civil & construction, `eng` mechanical & manufacturing, `hardware` electrical & electronic, `semi`, `materials` chemical & materials, `biomed` biomedical & medical devices, `aero`, `marine`, `energy` energy & power, `enviro` environment, water & waste, `auto` automotive & EV, `robotics`, `services` facilities & industrial services |
| `med` Health, care & science | `health` hospitals & clinics, `biotech`, `healthtech` digital health, `psych` psychology & allied health, `eldercare` eldercare & social care, `vet` veterinary & animal care, `science` |
| `fin` Finance | `fin` banking & investing, `insurance`, `fintech`, `crypto` |
| `law` Law | `lawintl` large law firms (40+ partners and officers), `law` boutique & small law firms |
| `biz` Business & services | `pro` consulting & accounting, `hr`, `retail`, `fashion`, `food`, `travel`, `events` events & exhibitions, `transport`, `maritime` maritime & shipping, `trading` wholesale & trading, `property`, `agri` |
| `arts` Arts, design & sport | `culture` arts & culture, `media`, `design`, `sport` |
| `soc` Education & society | `edu`, `early` early childhood & enrichment, `charity`, `community` social enterprise & community, `policy`, `security` |

Some keys keep an old name with a narrower meaning (e.g. `eng` is now mechanical & manufacturing, `build` civil & construction). Never rename or remove a key: saved profiles store interests as keys and the loader drops unknown ones. Each key needs an entry in `KW`. A new key must go in one `FIELD[...].k` list.

**Type codes** (`TYPE`): `G` Government, `S` Startup, `M` SME, `L` Large company, `X` SGX-listed, `C` Company (used by most of `RAW2`).

Current totals: about 3,260 unique organisations after dedupe (529 rows in `RAW`, about 390 names from `companies2.js` and 2,343 from `companies3.js`), 53 subcategories. Law has 242: local law corporations (LLC) and partnerships (LLP) from ACRA's register, with foreign firms' Singapore offices filtered out by name. Every subcategory has at least 8 (large law firms, policy and digital health are the thinnest); the seven added in Dec 2026 (`culture enviro psych eldercare vet maritime early`) have 33 to 72 each, from ACRA business codes (performing arts 902/903, film 5911, vets 750, allied health, residential care 87, waste and water 36 to 39, shipping, with a hand-checked list of local shipping firms), raiSE and ECDA's listing of preschool centres (operators with two or more centres). `events`, `trading` and `auto` (Dec 2026) have 43 to 55 each: ACRA picks by business code (823 events and exhibitions, 46 wholesale except general trading 46900, 45 motor trade and repair, 29 motor parts) with a matching word in the name, smallest first, hand-screened for foreign brands, plus existing companies moved over (Statista "Automotive" and "Wholesale" entries, Carro, Kin Global, VICOM and others). The third batch comes from the Straits Times/Statista lists (fastest-growing 2025 and 2026, best employers 2026, best startup employers 2026), FT/Statista high-growth Asia-Pacific 2026, the IMDA innovative tech companies directory, the SUTD startup directory, the Fintech News directory, Enterprise 50 (2026), the raiSE social enterprise directory, the Restaurant Association, NATAS, the Singapore Hotel Association, SCAL, SFA's licensed farms, data.gov.sg (Board of Architects register, HSA manufacturer licences, and ACRA's register of live companies filtered by business activity code, e.g. law corporations, games developers, charities, accounting firms, aerospace, marine, medical device, robotics, insurance, blockchain and property companies, ranked by number of officers) and Wikipedia categories (law firms, charities and non-profits, think tanks, esports, telecoms, research institutes). When adding more, keep the industries balanced (popular fields like tech can have more) and keep type codes honest: `S` only for lists of startups, `M` for SME and association lists, `C` when the list doesn't say. Don't drop a listed Singapore organisation without a reason: saved picks and sent logs refer to its id (the app copes if one disappears: the tracker keeps the stored name and a missing selection is cleared on load).

**Rule: Singapore-based organisations only.** Every organisation must be headquartered in Singapore. Foreign multinationals and the Singapore offices, branches or subsidiaries of foreign groups (foreign banks, Big Four accountants, international law firms, foreign-chain hotels, global tech and pharma) were removed in Dec 2026 at the owner's request, about 500 of them. Companies founded abroad that now have their head office here (e.g. Sea, Grab, Kulicke & Soffa) and Singapore joint ventures run from here stay. When adding, prefer SMEs and startups; ACRA picks are ranked smallest first (25 officers or fewer) and screened for subsidiary-style names ("(Singapore)", "Asia Pacific", "Branch", foreign brands). Check every new name by hand: lists like the fintech directory, the semiconductor association and Best Employers are full of foreign firms.

**Rule: every company must trace to a public source.** Add the source to `SOURCES` (`{t: title, u: url}`) before adding rows from it. Never invent companies, contacts or email addresses.

## App architecture (`index.html`)

- **Routing:** hash-based. `ROUTES = profile, companies, cv, email, send, tracker`; anything else renders `home`. Each view is a function on `V` returning an HTML string; `render()` sets `#app.innerHTML` and rebuilds the nav. There is no virtual DOM: the whole view re-renders.
- **State:** a single object `S`, persisted to `localStorage` key `if_state_v1` via `save()`. Shape (see `blank()`): `profile`, `fb` (company id → 1 picked / -1 hidden), `custom` (user-added companies), `sel` (selected company id), `cvs` (per CV key: `keep`, `drop`, `approved`, created lazily by `cvSt(c)`), `apps` (per-company email state, created lazily by `app(id)`), `log` (sent applications), `filt` (field, type, query, page size). If you change the shape, keep loading old saved state working (the loader merges with `blank()`), or bump the key.
- **Events:** delegated listeners on `document` for `input`, `change` and `click`. Buttons use `data-act="..."` handled in one `switch`; inputs use `data-bind` (profile field), `data-ent="section.id.field"` (profile entry), `data-app` (per-company app field), plus `data-redraft` / `data-rerender` flags. Most click actions fall through to `save(); render();` at the end, and the ones that `return` early must save themselves.
- **Escaping:** all user or data text going into HTML must pass through `esc()`.

### Key pieces

- `indL(k)` is the lower-case industry label for sentences (keeps "AI" upper case); use it instead of `IND[k].toLowerCase()`.
- **Fields/tabs:** tabs are For you, the eight main categories (`FK`), Government and All. `subField(k)` gives a subcategory's main category; `fieldOf(c)` is `gov` for type G, else `subField(c.ind)`; `inField(c, f)` filters a tab ("For you" = interests include the subcategory or another one in the same main category). Inside a main tab a row of subcategory chips with counts sets `S.filt.sub` (`inSub(c)`); the sidebar's Subcategory select (`#subSel`, options from `subOpts(fld)`, grouped by main category on For you / Government / All) sets the same value. On the Government tab the chips and select instead split by kind (`GK`, `gk(c)`: ministries & departments, statutory boards, Home Team & uniformed services, polytechnics & ITE), stored as `S.filt.sub = "g:<kind>"`. Changing tab clears it. Interest chips on the profile and the add-company select are grouped by main category.
- **Recommender:** `rulesScore()` gives a prior from interests and keyword hits (`KW` per industry). `prior()` scores an exact subcategory interest highest, then the same main category (`fieldHit`), then keyword hits. `feats(c)` gives the net: main-category one-hot, subcategory one-hot, type one-hot, interest in this subcategory, interest in this main category and keyword hits, so picking a few companies lifts the rest of that subcategory without moving its neighbours. `trainModel()` trains a tiny TF.js net (16 relu units → sigmoid) on that prior plus feedback (`S.fb`) and sent log entries, then writes `SCORE`. `retrain()` debounces it. `listed()` breaks score ties with `tieB(c)`: SMEs and startups first, then a hash of the id and student name, so equal scores don't list A to Z. Typing in the profile never retrains: inputs only set `scoreDirty`, `render()` retrains when you leave the profile page, and `trainModel()` refuses to run on it (training blocked the main thread and made typing lag). `m.fit` uses `yieldEvery:40` so training elsewhere stays responsive. Falls back to rules if TF.js fails.
- **CV tailoring is per kind of organisation + industry, not per company.** `archOf(c)` picks an archetype from `ARCH` (`startup` for S/M, `gov` for G, `research` when `isRes(c)` (science subcategory, or an A*STAR / research institute / laboratory name), else `large`); `cvKey(c)` is `archetype:industry` and `cvLabel(c)` its display name (e.g. "Startup CV, tech & software"). Every company with the same key shares one CV and one approval (`S.cvs[key]`). Only the email is per company. Keep it that way: it means a CV is reviewed once and reused, and any future AI step for CVs runs once per key, not once per company.
- **CV sections:** `SECS` / `SECL`: personal statement, work experience objective, education (entries have `title`, `detail`, plus optional `subjects` and `grades`), experience, key achievements and programmes (stored as `awards`), leadership and CCA (`leadership`), community service (`community`), projects, skills, languages, soft skills (`soft`). `TEXTS` are single strings, `LISTS` are entry arrays. The personal statement always comes first and the work experience objective always comes last; `ARCH[x].order` orders the sections in between.
- `tailor(c)` reorders sections, sorts `RANKED` sections and comma-separated skills by keyword relevance to the industry, drops empty projects/experience, estimates length (`estLines`) and cuts the last items of lower sections past `CV_LINES` (about two A4 pages), then returns `notes`, `removed`, `label` and `pages` for the CV page. `keep` / `drop` overrides live in `cvSt(c)`.
- **Email:** `draft(c)` builds subject and body from the profile and tailored CV; `ensureDraft` regenerates unless the user edited it (`A.edited`). `strayNumbers()` flags numbers not found in the profile. Approval is blocked while `[brackets]` or stray numbers remain.
- **Research organisations:** `isRes(c)` marks them. Instead of the general inbox, `resHelp(c)` (companies and email pages) tells the student to find the research groups / "People" pages, read one scientist's paper or project (Google Scholar link) and email that scientist at the address on their own staff page; the user pastes it, it's never guessed. `draft()` then greets "Dr [the scientist's surname]", asks which work they read, and asks for "a short research internship in your group at …". `viaForm(c)` (type G and not research) is what decides "apply through the official form"; A*STAR therefore gets an email path, not the Careers@Gov form.
- **Send:** opens a Gmail compose URL (or the government apply link when `viaForm(c)`). Daily cap of 10 logged sends. `logSend` adds to `S.log`.
- **Tracker:** statuses `Waiting, Replied, Interview, Offer, Rejected`; a follow-up (`followUp()`) is offered 7 days after sending.
- **PDF:** `cvPDF(c)` draws the tailored CV with jsPDF on A4, at most two pages, and saves via `downloads.save`.
- **CV import:** the profile page's "Already have a CV?" card takes a PDF, `.docx` or `.txt` file (`importFile` → `fileText`) or pasted text, then `sortCV()` sorts it: with Claude (`sample.json`) inside Claude, with Momen (`momenTask("sort_cv")`) outside it, and with the rule-based `parseCV()` if neither works (section headings via `HEADS`, bullets or new lines start entries, wrapped lines are joined, `Subjects:` / `Grades:` pulled out of education). `mergeImport()` only fills empty boxes and adds entries with new titles. Scanned (image-only) PDFs can't be read.
- **AI helpers:** `ai()` is true when either `sample` (inside Claude) or `momen` (outside Claude) is available. Inside Claude: `ask()`, `askJSON()` and the help chat drawer. Outside: `momenTask(task, text)` runs the Momen Actionflow `ai_task` (tasks `sort_cv`, `whats_missing`, `smooth_email`, `why_company`) for CV import sorting, "What's missing?", "Smooth the wording" and "Draft it with AI" (the "why this company" box, `aiWhyCo`). `WHY_PROMPT` in the page must stay in step with the agent's `why_company` rules in Momen. The help chat stays Claude-only.
- **Momen connector** (`MOMEN`, `momenTask`, `mGql`, `mOpen`): calls the deployed GraphQL API as an anonymous visitor, with no token. The anonymous and logged-in roles may run only `ai_task`. The flow is async: the mutation returns a task id, and the page polls `<flow>_result`. Task ids are sequential, so the page sends a random 256-bit `key` and the flow's last node encrypts the answer with it (SHA-256 counter keystream, XOR, hex); `mOpen` decrypts it. The flow also deletes the stored AI conversation. Prompts and guardrails live in the Momen agent `internship_helper`, not in the page. **Never put the Momen Admin Bearer Token in this repo.** Setup and the exact backend layout: `docs/momen-setup.md`.
- **Unused code:** the `aiWhy` and `aiCv` click handlers and the `type` action have no buttons in any view. Wire them up or remove them deliberately; don't assume they run.

## Product principles (keep these when changing behaviour)

1. **Never invent facts.** CVs and emails contain only what the student wrote. AI prompts all say so explicitly, and AI output with new numbers is rejected. The AI "why this company" draft may only use the student's notes, their profile and the company's listing fields; it must never state other facts about a company. Keep those guardrails in any new prompt.
2. **The student stays in control.** The app never sends email; the user approves the CV and email and presses send in their own Gmail. Contacts are pasted by the user, never guessed.
3. **Private by default.** All data stays in `localStorage`; no analytics, and no backend except the stateless Momen AI call, which gets only the text an AI button works on, when pressed. "Delete my data" must wipe everything.
4. **Plain, short copy** written for teenagers, in British/Singapore spelling ("organisation"). Avoid jargon.
5. **Mobile works:** below 900px the layout goes single-column and a bottom nav replaces the top steps.

## Conventions

- Match the existing compact style: short helper names (`$`, `esc`, `co`, `app`, `P`), template-string views, `"use strict"`.
- Colours and fonts come from CSS variables in `:root` (`--acc` is the orange accent).
- No build step: don't add tooling or dependencies unless asked. Any new external library should be loaded lazily from a CDN like jsPDF.
- Check changes by serving the folder and clicking through all six steps, in both a normal browser (no `window.claude`) and, if possible, a narrow mobile viewport.
