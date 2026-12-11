# Google sign-in: Gmail sending and Google Drive saving (optional)

With this set up, a student can press **Send now from my Gmail** on an approved email. The page sends it from their own Gmail account with their saved CV attached as a PDF, and logs it in the tracker. Without it, the app works as before: **Open in Gmail** and attach the CV by hand.

Both features use the same Google Cloud project and Client ID (`GMAIL_CLIENT_ID` in `index.html`).

## Saving to Google Drive

A **Sign in with Google** button on the home page and in the top bar saves the student's progress (profile, CVs, emails, tracker) to their own Google Drive, so they can carry on from any device.

- Scope `drive.appdata` (plus `openid email`, to show who is signed in). The app can only see its own hidden file, `internship-finder.json`, in the student's Drive, never their other files. You (the site owner) never get a copy: there is no server.
- It saves 3 seconds after each change. On sign-in: with no Drive copy it uploads this browser's; if this browser is empty it loads the Drive copy; if both hold different progress (and Drive changed since this browser last synced) the student chooses which to keep.
- The token lives in memory for about an hour. After a reload or when it runs out, someone who signed in on this browser before is reconnected on their next tap on a button or link: Google's window opens and closes by itself, with no account picker or consent screen (browsers block sign-in pop-ups that open without a tap). It also refreshes in the token's last 5 minutes. The top bar shows **Reconnect Google Drive** until then, and changes are still saved in the browser. The Start sign-in step and the "Sign in before you send" banner are shown only to people who have never signed in on this browser. Gmail sending asks for consent only the first time (`prompt: ""`, with the signed-in account as the hint).
- **Delete my data** also deletes the Drive file when signed in, and **Sign out** leaves both copies in place.

Extra setup: in **APIs & Services → Library** enable **Google Drive API**, and under **Data access** add the scopes `https://www.googleapis.com/auth/drive.appdata`, `openid` and `.../auth/userinfo.email`.

## How Gmail sending works

- The page uses Google Identity Services in the browser (no backend). It asks only for the `gmail.send` scope: it can send mail, but can't read, list or delete anything in the inbox.
- The access token is kept in memory for the visit (about an hour) and is never saved. **Disconnect** and **Delete my data** revoke it.
- Nothing is sent without a press on Send (one email), or on **Review and start sending** followed by the last check and **Start sending** (the Send tab). Each email still needs an approved CV, an approved email with no problems and a contact the student pasted. The sending limits (40 a day, 100 in total) apply.
- **Sending the whole selection (Send tab):** after a last check with three ticks, the app sends the ready emails strictly one a minute, from the open tab only (no server, still only `gmail.send`). Each can be skipped until it goes; it pauses when Google's token runs out (about an hour; Continue asks again with a tap), when offline, or when the page is closed, and never sends an email twice.

## Follow-ups and tracking (still only `gmail.send`)

- When an email is sent from the app, the tracker row keeps Gmail's message id and conversation id (`gid`, `tid`, returned by the send call) and the Message-ID header the app set (`mid`).
- Follow-ups are due on **day 7 and day 14** after sending (`FU_DAYS`), each at least 3 days after the one before, only while the row is still *Waiting*. **Send follow-up** goes into the same Gmail conversation (`threadId`, `Subject: Re: …`, `In-Reply-To` / `References`); the first re-attaches the saved CV. Without the reply check, the student first confirms they've looked for a reply ("Check they haven't replied first").
- Gmail may replace the app's Message-ID with its own. The follow-up still lands in the student's conversation (thread id plus matching subject); in the employer's mail client it is grouped by subject. With the reply check on, the real Message-ID is read and used.
- Rows sent with **Open in Gmail** get **Write follow-up in Gmail** (a compose window with the reply subject), **Copy** and **I've sent it**. Every row links to Gmail: **Open conversation** (by thread id) or **Look for a reply** (a search for mail to or from that address). `authuser` is the Drive sign-in address when known.
- The tracker shows replies and reply rate, follow-ups sent and how many replies came after one, and average days to a reply (the time a status first leaves *Waiting* is kept as `rAt`).

## Optional: Check Gmail for replies (`GMAIL_READ`, off by default)

Set `GMAIL_READ=true` in `index.html` to show **Check Gmail for replies** on the tracker. It asks, separately and only when pressed, for `https://www.googleapis.com/auth/gmail.metadata`, keeps the token in memory, and for each conversation the app sent reads only the `From` and `Message-ID` headers (`threads.get`, `format=metadata`), never message text. A message from someone else sets a *Waiting* row to *Replied*; one from `mailer-daemon` / `postmaster` marks it *Didn't arrive* and stops its follow-ups. Before sending a follow-up it checks that conversation first. While connected it re-checks when the tracker opens (at most every 5 minutes).

`gmail.metadata` is a **restricted** scope: add it under **Data access**; in **Testing** your listed test users can use it straight away. For everyone, Google's restricted-scope verification applies, which normally includes a yearly third-party security assessment (check Google's current rules for apps whose data never leaves the browser). Update the privacy policy to say what is read before switching it on.

## Setup (about 10 minutes)

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create a project, e.g. "Internship Finder".
2. **APIs & Services → Library**: find **Gmail API** and press **Enable**.
3. **Google Auth Platform** (or **OAuth consent screen**):
   - **Branding**: app name, support email, developer contact.
   - **Audience**: user type **External**, publishing status **Testing**. Under **Test users**, add each Gmail address that should be able to send (up to 100).
   - **Data access**: add the scope `https://www.googleapis.com/auth/gmail.send`.
4. **Clients → Create client**: type **Web application**. Under **Authorised JavaScript origins** add the address the site is served from (the live site is `https://intern-net.xyz`: add it, `https://www.intern-net.xyz` and `https://tahabaliwala-create.github.io`, plus `http://localhost:8000` for testing). No redirect URI is needed.
5. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`) into `GMAIL_CLIENT_ID` near the top of the Gmail section in `index.html`. A client ID is public by design and safe to commit. There is **no client secret** in this flow: never put one in the repo.

## Before opening it to everyone

`gmail.send` is a *sensitive* scope. While the project is in **Testing**, only listed test users can connect, and Google shows an "unverified app" warning. To let any student use it, submit the app for Google's verification (privacy policy page, home page on a verified domain, a short video of the sign-in and send flow). Until then, keep the test-user list to the students you work with.

## Where it doesn't work

Inside a Claude artifact the Google sign-in pop-up may be blocked. The page then shows the reason and the student can still use **Open in Gmail**.
