# ResumeForge — Resume / CV / Cover Letter / Portfolio Builder

A self-contained web app where **any user** fills in their own details once
and instantly gets four outputs: a Résumé, a CV, a Cover Letter, and a
Portfolio website — all generated live, in the browser, with no signup,
no backend, and no data leaving their computer.

This is the tool itself (like the "Portfolio Section" app you uploaded),
not a finished personal site — it's what a user opens to *build* their own.

## Run it
Open **index.html** in any browser. That's it — no install, no server.

## How it works
1. **Left panel** — a 6-step form: Personal Details → Experience →
   Education/Certifications → Skills → Projects → Cover Letter.
2. **Right panel** — a live preview with 4 tabs (Resume / CV / Cover Letter /
   Portfolio) that updates instantly as the user types.
3. Data autosaves to the browser's `localStorage` after every change, so
   refreshing the page never loses progress.

## What a user can do with their finished documents
- **🖨 Print / Save as PDF** — exports whichever tab is currently open as a
  clean, no-clutter PDF (the print stylesheet hides all the app UI).
- **Download Portfolio Site** — generates one complete, standalone
  `.html` file with their content baked in, styled and ready to upload to
  GitHub Pages, Netlify, or any host — no dependency on this app afterward.
- **Save My Data** — exports their entered details as a `.json` file they
  can keep as a backup or move to another device.
- **Load Saved File** — re-imports that `.json` to continue editing later.
- **Generate / Regenerate Draft** (Cover Letter step) — auto-drafts a
  cover letter using their summary and most recent job, which they can then
  edit freely.

## Files
- `index.html` — app shell: top bar, form wizard, preview pane
- `style.css` — all styling (the "drafting sheet" visual system + print rules)
- `app.js` — state management, form rendering, the 4 preview renderers, and
  the standalone-portfolio HTML generator

## Extending it
- Add more skill categories or project fields by editing the relevant
  `render___()` function in `app.js`.
- The standalone portfolio export (`buildStandalonePortfolioHTML`) is a
  separate, self-contained template — edit it directly to change what
  exported sites look like.
- To add real PDF generation (instead of relying on the browser's
  print-to-PDF), you could later wire in a library like `jsPDF` or
  `docx.js` loaded from a CDN — the print button's logic lives in
  `app.js` under `printBtn`.
- To make this multi-user with persistent server-side storage, you'd swap
  the `localStorage` calls for real API calls to a backend (or a service
  like Firebase/Supabase) — everything else stays the same.
