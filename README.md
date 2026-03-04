<<<<<<< HEAD
# Personal AI Consulting Website Generator

## What this is
This project is a beginner-friendly static website generator for personal AI consulting sites. You edit one file (`content.json`), run a single build command, and the script generates `docs/index.html` for GitHub Pages deployment. It can optionally polish your About text with Anthropic Claude if you add an API key.

## Setup
1. Clone this repository.
2. Copy `.env.example` to `.env`.
3. (Optional) Add your Anthropic API key in `.env` as `ANTHROPIC_API_KEY=...`.
4. Update `content.json` with your personal information and services.
5. Run `npm run build`.
6. Commit and push your changes.
7. In GitHub: open **Settings → Pages**, set source to your branch and the `/docs` folder, then save.

## Updating your content
Only edit `content.json`, then run `npm run build` again to regenerate `docs/index.html`. Commit and push both updated files.

## Deploying
GitHub Pages serves this site from `docs/index.html`. Make sure your repository is configured to publish from the `/docs` folder in Pages settings.

## Cost
The Claude API is pay-per-token and has no required subscription plan. The AI enhancement step is completely optional—if you skip the API key, the build still works and uses your original About text.
=======
# Midterm_IS322
>>>>>>> daba91d53c2524cfe6a7e75ea509128e938817f8
