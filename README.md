# Internship Finder

**Helping secondary school and JC students in Singapore find and land internships, without the stress.**

Getting an internship as a secondary or JC student is hard. Most listings are aimed at university students, and many students don't know which companies to approach, how to write a CV, or what to say in a cold email. Internship Finder walks you through the whole process in one place.

## Features

- **Company directory:** hundreds of Singapore organisations (government agencies, statutory boards, startups, SMEs, large companies and SGX-listed firms). Every entry comes from a public source and links to it.
- **Filter and sort:** browse by industry and company type, or let the app sort companies for you.
- **Profile once, reuse everywhere:** enter your education, awards and projects one time.
- **Tailored CVs:** generate a CV for each company, polish the wording, review what changed, then download it as a PDF.
- **Outreach emails:** draft a cover email in a formal or friendly tone, plus a follow-up for when a company hasn't replied.
- **Application tracker:** see who you've written to and who needs a nudge.
- **Private by design:** your data stays in your browser (localStorage), and you can delete all of it with one click.

## Getting started

It's a static site with no build step and no server.

```bash
git clone https://github.com/tahabaliwala-create/internship-finder-webapp.git
cd internship-finder-webapp
python3 -m http.server 8000
```

Then open http://localhost:8000. You can also just open `index.html` in a browser.

## Project structure

| File | What it does |
| --- | --- |
| `index.html` | The whole app: layout, styles and logic |
| `companies.js` | Company data and the sources it comes from |
| `companies2.js` | More company data |

## Who it's for

Secondary school and junior college students in Singapore who are looking for work experience, job shadowing or internships.
