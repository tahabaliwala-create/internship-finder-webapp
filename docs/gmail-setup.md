# Sending from Gmail (optional)

With this set up, a student can press **Send now from my Gmail** on an approved email. The page sends it from their own Gmail account with their saved CV attached as a PDF, and logs it in the tracker. Without it, the app works as before: **Open in Gmail** and attach the CV by hand.

## How it works

- The page uses Google Identity Services in the browser (no backend). It asks only for the `gmail.send` scope: it can send mail, but can't read, list or delete anything in the inbox.
- The access token is kept in memory for the visit (about an hour) and is never saved. **Disconnect** and **Delete my data** revoke it.
- Nothing is sent without a press on Send (one email), or on **Send all n from my Gmail** followed by **Yes, send them** (the batch page). Each email still needs an approved CV, an approved email with no problems and a contact the student pasted. The daily cap of 10 applies.

## Setup (about 10 minutes)

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create a project, e.g. "Internship Finder".
2. **APIs & Services → Library**: find **Gmail API** and press **Enable**.
3. **Google Auth Platform** (or **OAuth consent screen**):
   - **Branding**: app name, support email, developer contact.
   - **Audience**: user type **External**, publishing status **Testing**. Under **Test users**, add each Gmail address that should be able to send (up to 100).
   - **Data access**: add the scope `https://www.googleapis.com/auth/gmail.send`.
4. **Clients → Create client**: type **Web application**. Under **Authorised JavaScript origins** add the address the site is served from (for example `https://<your-site>` and `http://localhost:8000` for testing). No redirect URI is needed.
5. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`) into `GMAIL_CLIENT_ID` near the top of the Gmail section in `index.html`. A client ID is public by design and safe to commit. There is **no client secret** in this flow: never put one in the repo.

## Before opening it to everyone

`gmail.send` is a *sensitive* scope. While the project is in **Testing**, only listed test users can connect, and Google shows an "unverified app" warning. To let any student use it, submit the app for Google's verification (privacy policy page, home page on a verified domain, a short video of the sign-in and send flow). Until then, keep the test-user list to the students you work with.

## Where it doesn't work

Inside a Claude artifact the Google sign-in pop-up may be blocked. The page then shows the reason and the student can still use **Open in Gmail**.
