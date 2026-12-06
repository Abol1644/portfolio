# Portfolio

Personal portfolio built with Next.js and exported as a fully static site for GitHub Pages.

## Development

```bash
npm install
npm run dev
```

In development, Home is available at `http://localhost:3000/`; `/portfolio/` remains an alias. The production static export keeps its `/portfolio` base path for GitHub Pages.

## Production build

```bash
npm run build
```

The static website is generated in `out/`.

## GitHub Pages

This repository is published at `https://abol1644.github.io/portfolio/`. The Next.js `basePath` is configured as `/portfolio`, and trailing slashes are enabled for GitHub Pages compatibility. Pushing to `main` builds and deploys the site using GitHub Actions.

In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.
