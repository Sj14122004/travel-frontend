# TRAVEL LINK

It is a tinder for solo travellers. A traveller can find partners for visiting any place.

This is the website. The API is in [travel-backend](https://github.com/Sj14122004/travel-backend).

Built with React, TypeScript, Material UI, Redux Toolkit and Vite.

## Installation

You need Node.js 20.19 or newer, and the API running.

```bash
npm install
cp .env.example .env
npm run dev
```

The website opens at http://localhost:5173.

## Environment Variables

[.env.example](.env.example) explains each one. `VITE_BACKEND_URL` and `VITE_SITE_KEY` are required. They all end up in the browser, so never put a secret here.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start for development |
| `npm run build` | Check types and build into `dist` |
| `npm run lint` | Check the code style |
| `npm run build:e2e`, then `npm test` | Test the main journeys, accessibility and layout in a real browser with a fake API. Run `npx playwright install chromium` once first |
| `npm run audit:prod` | Look for known vulnerabilities |

## Deployment

Every push runs the checks, and Vercel publishes each push to `main`. To publish only after the checks pass, open the repository's **Settings > Secrets and variables > Actions** and add:

| Kind | Name | Value |
| --- | --- | --- |
| Secret | `VERCEL_TOKEN` | A token from your Vercel account settings |
| Secret | `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | From the Vercel team and project settings |
| Variable | `PRODUCTION_URL` | Address of the website, for example `https://your-project.vercel.app` |
| Variable | `DEPLOY_ENABLED` | `true` |

Then turn off Vercel's own deployments for this repository (**Project > Settings > Git**). Otherwise Vercel also publishes every push, without waiting for the tests.

If the new version fails its check after going live, the previous one is put back automatically.

Page titles and descriptions are in [src/constants/seo.json](src/constants/seo.json). Security headers and caching are in [vercel.json](vercel.json).

## Screenshots

![Travel Link screenshot](<src/assets/Screenshot 2024-08-17 155259.png>)

![Travel Link screenshot](<src/assets/Screenshot 2024-08-17 153032.png>)

![Travel Link screenshot](<src/assets/Screenshot 2024-08-17 154033.png>)

## Author

- GitHub: [@Sj14122004](https://github.com/Sj14122004)

## Credits

- Original project by David Goyal: [LinkedIn](https://www.linkedin.com/in/david-goyal), [X](https://x.com/David__Goyal)
