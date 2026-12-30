# Internship Finder

**Helping secondary school and JC students in Singapore find and land internships, without the stress.**

Live site: [intern-net.xyz](https://intern-net.xyz)

Getting an internship as a secondary or JC student is hard. Most listings are aimed at university students, and many students don't know which organisations to approach, how to write a CV, or what to say in a cold email. Internship Finder walks you through the whole process in one place: build your profile once, pick organisations, get a CV of up to two pages tailored to each kind of organisation and industry, get an email written for each organisation, send them from your own Gmail, and track the replies.

## Features

### Your profile
- **Three ways to start:** upload or paste a CV you already have (PDF, Word or text, sorted into your profile for you to check), **talk it through** (8 short questions answered out loud or typed), or go **step by step** (6 short screens with examples). No account needed.
- **Tips as you type:** one clear tip under each entry at a time: what's missing (what you did, a result, the year, your subjects), with an example that fits that entry. Tips marked "Optional" are only for things that are true, and you can dismiss them.
- **Personal statement drafted from your entries:** "Write it from my entries" builds a statement from your level, school, subjects, interests and your best entries, smoothed by AI where available, then checked so nothing new is added.
- **Links, dates and a school letter:** optional LinkedIn, GitHub and portfolio links (on every CV and email), internship dates picked on a calendar, and an optional letter or form from your school that is attached to every email.

### Finding organisations
- **About 4,760 Singapore organisations**, each from a public list or the public company register, which the app links to: government agencies, universities, hospitals, startups, SMEs, fintechs, AI and cybersecurity firms, games studios, law firms, charities, research institutes, SGX-listed companies and more, with a focus on SMEs and startups. Every one is based in Singapore or has a major operation here, and has its official website and a short write-up from public sources.
- **Contact addresses from public pages:** about 4,100 organisations have a published HR, careers or general inbox, each found on a public page that the app names. About 400 more show the usual HR address on the organisation's own domain, labelled as guessed and offered only after a check that the mailbox exists. Government agencies link to their own application forms. For research institutes, the app tells you to write to a scientist whose work you've read. Scientists' addresses are never guessed.
- **Browse by field:** For you, eight main fields (Tech, Engineering, Health, care & science, Finance, Law, Business & services, Arts, design & sport, Education & society), Government and All, split into 55 subcategories. Search by name, filter by kind of organisation, and view as a list, grid, by area or one at a time ("Quick pick", swipe on a phone).
- **Ranking that learns, on your device:** organisations are ranked from your interests and your whole CV (projects and experience count most), and the ones you pick or hide move look-alikes up or down. A small language model in your browser matches what your entries mean, not only keywords, and a small model learns from your picks. If the language model can't load, keywords are used. "Rank by" lets you lean towards your interests or your CV.
- **Select many at once:** tick organisations, or pick the top 10, 25, 50 or 100 in one click (mostly SMEs and startups, spread across your areas). The menu shows how many CVs and days of sending each choice means. "Your selection" lets you check the mix by area, kind of organisation or CV type, and get more like the ones you kept.

### CVs
- **One CV per kind of organisation and industry,** such as "Startup CV, software & apps" or "Government agency CV, finance & fintech", shared by every organisation that fits it. Approve it once and it's reused.
- **Tailored, never invented:** each CV opens with one short paragraph: your own statement, plus one line on the internship you're looking for that fits the kind of organisation and industry, and your dates. Sections and entries are ordered by how well they fit the field, section names fit the field (e.g. "Technical projects"), and a "What changed" panel explains every move. Nothing you wrote is ever left off: if a CV runs long, the text shrinks a little, and past two pages the app tells you what to shorten.
- **Change it in plain words:** "Change this CV" takes requests like "put my robot project first" or "fit on one page", and AI can suggest clearer wording that you accept or skip.
- **Designs and PDFs:** 27 layouts and 27 fonts with a live A4 preview, a plain black-and-white PDF for online forms, and "Copy CV text". Every approved CV is saved under My CVs, and later profile changes never alter a saved CV until you choose "Update with my new profile".

### Emails
- **The email studio:** choose a template (Short and direct, Project first, Learn and shadow, Quick chat first and more, or paste your own). The app suggests one that suits your profile. Then every email in your selection is written for its organisation: AI writes only two short parts (why this organisation, and which of your entries fits), and each part is checked for made-up facts, numbers and clichés before it is used. Otherwise a sentence built from the organisation's public write-up is used.
- **Check and approve each one:** the organisation part is highlighted so you can check it's true. "Change this email" handles requests like "shorter", "more formal" or "talk about my volunteering", for one email or all of them, with Undo.

### Sending and tracking
- **You press send:** connect your Gmail and start a sending queue that sends one email a minute, each with the right CV (and your school letter) attached, while the tab is open. You can watch, skip, pause or stop it. Or send one at a time, or open each email in Gmail and send it there. Up to 40 sends a day and 100 in total.
- **Tracker and follow-ups:** see who you wrote to, which CV they got and their status. Follow-ups are ready on day 7 and day 14. If you sent from the app, they go as a reply in the same Gmail conversation; otherwise they open in Gmail, written for you. Nothing is ever sent without your press. For interviews, AI can prepare likely questions and which of your entries to use.

### Private by design
Everything is stored in your browser. If you sign in with Google, your progress is also saved to a hidden file in your own Google Drive, which only this app can read, and never on our servers. There are no analytics. The AI buttons send only the text they work on, when you press them. "Delete my data" wipes everything.

## AI help

- **On the public website,** AI tasks run on a small [Momen](https://momen.app) backend (`ai_task`) using Claude Haiku. The page sends only the task name and the text to work on, the answer comes back encrypted with a one-off key that only your browser holds, and Momen deletes its copy of the conversation straight away. The instructions, including "never invent facts", live in Momen ([docs/momen-setup.md](docs/momen-setup.md)). Momen's free server allows one new AI task a second for the whole project, so the page spaces its requests and retries when it is busy. An optional free Cloudflare Worker can take over ([docs/ai-backend.md](docs/ai-backend.md)).
- **Inside Claude** (as a Claude artifact), the same features use Claude directly, plus a help chat.
- **Every AI result is checked in the page:** new numbers, names or claims that aren't in your own text, clichés and wrong lengths are rejected, and the app falls back to its own rules. If the AI can't be reached, everything still works without it.

## Getting started

It's a static site with no build step, no dependencies to install and no server.

```bash
git clone https://github.com/tahabaliwala-create/internship-finder-webapp.git
```

```bash
cd internship-finder-webapp
```

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. You can also just open `index.html` in a browser.

An internet connection is needed for the fonts, the CV import readers (pdf.js, Mammoth) and the PDF library, which are all loaded from CDNs. Gmail sending and Google Drive saving need a Google OAuth client ID ([docs/gmail-setup.md](docs/gmail-setup.md)).

### Live site and custom domain

The site is served by GitHub Pages from `main` at **https://intern-net.xyz** (the `CNAME` file holds the domain). DNS is set at gen.xyz (default nameservers, then Manage DNS): four `A` records for the bare domain (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and a `CNAME` for `www` to `tahabaliwala-create.github.io`. Turn on **Enforce HTTPS** in Settings → Pages once GitHub has issued the certificate. If the domain changes, add the new address to the Google OAuth client's Authorised JavaScript origins (`docs/gmail-setup.md`) and, if the AI Worker is used, to its `ORIGINS`.

## How it works

The app has six steps, each with its own page (`#profile`, `#companies`, `#cv`, `#email`, `#send`, `#tracker`):

1. **Profile:** import a CV, talk it through or go step by step.
2. **Companies:** browse, search and select organisations, then check your selection.
3. **CV:** review and approve one CV per kind of organisation and industry.
4. **Email:** pick a template, let the app write each email, then check and approve them.
5. **Send:** fix anything that needs you, then send from your Gmail (queue, one at a time, or in Gmail itself).
6. **Tracker:** update statuses, send follow-ups and prepare for interviews.

## Project structure

| File | What it does |
| --- | --- |
| `index.html` | The whole app: layout, styles and logic in one file |
| `companies.js`, `companies2.js`, `companies3.js` | The organisations and the public sources they come from |
| `meaning.js` | Small word-meaning model for the ranking, runs in the browser (from Minish Lab's potion-base-8M, MIT licence) |
| `companies_info.js` | Each organisation's about text, official website and published contact address, built from public sources |
| `contacts_named.js` | Named contacts for organisations that publish no inbox (optional) |
| `schools.js` | Singapore schools from MOE's dataset, used to correct school names heard by speech recognition (optional) |
| `mictest.html` | A microphone and speech test page, linked from the app's microphone help |
| `worker/ai-worker.js` | Optional Cloudflare Worker that runs the AI tasks for free |
| `docs/` | Setup guides: Momen AI backend, Worker, Gmail and Drive, email writing |
| `CLAUDE.md` | Detailed notes on the data format and how the code works |

## Adding companies

Every organisation must come from a public source. Add the source to `window.SOURCES`, then add rows:

- In `companies.js`, one per line inside a `RAW.<sourceKey>` block: `Name|industry|type|note|applyLink(optional)`.
- In `companies2.js` or `companies3.js`, a group object in `window.RAW2` that shares one industry, type and note: `{s:"sourceKey", i:"industry", t:"type", n:"note", v:"Name A ; Name B ; Name C"}`.

Industry keys and type codes are listed in [CLAUDE.md](CLAUDE.md). Students can also add an organisation they found themselves from the end of the list; those are saved in their browser only.

## Who it's for

Secondary school and junior college students in Singapore who are looking for work experience, job shadowing or internships.
