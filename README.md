# The Tarot Index

A static, responsive tarot reference page built from the supplied `tarot_interpretations` JSON.

## Files

- `index.html` — page structure
- `styles.css` — visual design and responsive layout
- `app.js` — search, filters, card navigation and random draw
- `cards.json` — all 78 card records from the supplied data

## Preview locally

Because the page loads `cards.json` with `fetch()`, open it through a local web server rather than double-clicking `index.html`.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a GitHub repository (or use an existing one).
2. Upload all four site files to the repository's root: `index.html`, `styles.css`, `app.js`, and `cards.json`.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then save.
6. Wait for GitHub Pages to publish and open the URL shown in Settings → Pages.

No build step, framework, package installation or custom domain is required.

## Content note

The card interpretations are included from the JSON supplied for this build. The source attribution in the page links to Mark McElroy's *A Guide to Tarot Meanings*: https://www.madebymark.com/a-guide-to-tarot-card-meanings/
