# Editing the website (no code)

1. Open **https://deniston-antony.github.io/deniston_website/admin/**
2. Sign in with a GitHub fine-grained token (one-time setup; the sign-in page shows the steps:
   only the `deniston_website` repo, permission **Contents: Read and write**).
3. Pick a tab (Quotes, Projects, Poems, Nature, Tamil, Resume, Home, Footer), edit, add, reorder or delete items.
   Uploading an image saves it to `images/` straight away.
4. Click **Save & publish**. The live site updates in 1–2 minutes.

All page content is stored in `data/content.json`; `js/render.js` draws the pages from it.
To preview locally, run `start-server.bat` (Windows) or `python3 -m http.server` and open http://127.0.0.1:8000.
