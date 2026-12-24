# JollyBuoy Technology Services Inc.

The production site at https://jollybuoy.com runs on Netlify. A push to main triggers a build. Netlify serves only the generated dist directory. Earlier Vite files in src, public and the root index.html are no longer build inputs.

## Local preview

Use Node 22 or later with npm, tar and Python 3. Run `npm ci` then `npm run dev` and open http://127.0.0.1:4173/. Local requests stay in preview mode.

## Site maintenance

- Run `npm run build` for a production build. The entry point is render.cjs. It unpacks the media and Three.js license, builds the 14 HTML pages with build.cjs, assembles the styles and bundles main.js with esbuild.
- Update plans.json and the corresponding answers in advisor.js together. Industry examples are defined in industries.json. The assistant supports guided answers and compatible on-device models. Remote model calls are disabled.
- To update artwork, extract website-media.tar.gz into an empty folder. Repack the assets directory and three-license.txt at the archive root. Keep image names and casing intact.
- The Netlify form is named `quote`. Check form detection, notifications and the Review request step on the deployed Contact page. Only Send request submits to Netlify. Careers opens an email draft.
- To recover a previous release, republish it in Netlify and revert the corresponding Git change before the next deployment.
