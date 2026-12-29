# Editing the portfolio

The portfolio has an editor at:

https://chavezengr.github.io/joeram-chavez-portfolio/admin/

You change text there, add or remove roles, projects, tools and awards, and upload a new resume. The layout stays the same. Only the content changes.

## Sign in (first time only)

The editor saves to this GitHub repository, so it needs a GitHub access token. You make the token once and the browser remembers it.

1. Open the editor and choose **Sign In Using Access Token**.
2. Follow the link it shows to GitHub's token page.
3. Create a fine-grained token:
   - Repository access: **Only select repositories**, then pick `joeram-chavez-portfolio`.
   - Permissions: **Contents**, set to **Read and write**.
   - Expiration: your choice. When it expires, make a new one the same way.
4. Copy the token, paste it into the editor and sign in.

Sign in as `chavezengr`. A token from another account cannot save to this repository.

Treat the token like a password. It is kept in that browser only. To remove it, sign out in the editor. To cancel it everywhere, delete it on GitHub under Settings, Developer settings, Personal access tokens.

## Who can get in

Anyone can open the editor's address, but all they see is a sign-in screen. Nothing can be read or saved without a GitHub token that has write access to this repository, and only you can make one. The content itself is already public on the site, so the sign-in screen gives nothing away.

The lock is your GitHub account, so keep that safe:

- Turn on two-factor authentication for `chavezengr` on GitHub (Settings, Password and authentication).
- Use a fine-grained token limited to this one repository with only the Contents permission, as in the steps above. If it leaks, the most it can do is change this site's files, and every change can be undone from the history.
- Give the token an expiry date, and never paste it anywhere except the editor's sign-in box.
- Sign out of the editor on a computer that is not yours.

The admin page also carries a security policy that lets the browser load the editor and talk to GitHub only. If the editor ever shows a blank page after an update, that policy in `admin/index.html` is the first thing to check.

## What you can edit

| In the editor | What it changes on the site |
| --- | --- |
| Resume | The PDF that recruiters download, and whether the download and request buttons show |
| Page text | Your name, status line, introduction, quick facts, section headings, footer location |
| Contact links | Email, LinkedIn, GitHub addresses and the form inbox |
| Experience | The roles on the climb. Add, edit, delete or drag to reorder |
| Projects | The project cards |
| Tech stack | The groups of tools and the icon for each tool |
| Awards and education | The lines under the tech stack |

Experience is listed oldest first. The last role in the list is your current one and sits at the top of the climb. Level numbers follow the order, so you never type them.

## Saving

Press **Save** in the editor. The change is saved to GitHub straight away, and the live site updates by itself about one to two minutes later. If the site still shows the old text, reload the page.

Every save is kept in the repository's history, so any change can be undone.

## Updating the resume

1. Open **Resume** in the editor.
2. Under **Resume file (PDF)**, upload the new PDF.
3. Save.

The "Resume (PDF)" button at the top of the site and the "Download PDF" card in the contact section then open the new file.

Older PDFs stay in the `public/resume` folder until you delete them. You can do that from the editor's Assets page.

## Resume requests

The contact section has a **Request updated resume** card. A recruiter fills in their name, email, company and the role they are hiring for. The request arrives in the same inbox as the contact form, with the subject "Resume request from the portfolio". Reply to them with your latest resume.

To hide the card, open **Resume** in the editor and turn off **Show the "Request updated resume" button**.

## Trying changes on your computer first

1. Run `npm run dev` in the project folder.
2. Open http://localhost:5173/joeram-chavez-portfolio/admin/ in Chrome or Edge.
3. Choose **Work with Local Repository** and pick the project folder.

Edits are written to the files on your computer and nothing is sent to GitHub. The site at http://localhost:5173/joeram-chavez-portfolio/ shows them as you save.

## How it works

- The content is in `src/content/`, one JSON file for each item in the table above.
- `src/data.ts` reads those files for the page components.
- The editor is Sveltia CMS. Its settings are in `public/admin/config.yml`.
- `.github/workflows/deploy.yml` rebuilds and publishes the site every time the `main` branch changes. You no longer need to run `npm run deploy`, though it still works.

To add a new icon to the tech stack list, add it to `src/icons.ts` and to the icon options in `public/admin/config.yml`.

The Ask AI chat has its own copy of your background in `worker/src/knowledge.js`. Edits made in the editor do not reach it, so update that file by hand after a big change.
