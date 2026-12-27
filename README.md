# Krishna Mohan · Engineering and applied science

[Open the portfolio](https://krishna-mohan-ai.vercel.app/)

The site is a static, multi-page portfolio. Serve the contents of `site/` at the web root. No bundler, database or API key is required.

## Local preview

Run `python3 -m http.server 8000 -d site` in the repository root and open [localhost](http://localhost:8000/). Use a web server so root-relative assets, folder links, the particle sampler and the clipboard work. On Vercel, deploy the contents of `site/` to the krishna-mohan-ai project.

## Guide

- The homepage opens with a halftone animation and a rotating title. Move or tap on the pixel field to send a ripple through the illustration. The pause control also holds the title. Below the introduction, visitors can try the 3D optimization demo and browse three selected pieces at a time. The [applied science](https://krishna-mohan-ai.vercel.app/?focus=science#highlights), [ML engineering](https://krishna-mohan-ai.vercel.app/?focus=mle#highlights) and [software](https://krishna-mohan-ai.vercel.app/?focus=sde#highlights) links still work.
- Research has four studies with standalone pages and a separate [optimizer lab](https://krishna-mohan-ai.vercel.app/research/optimization/). The lab computes the derivatives of a synthetic two-parameter surface locally. The plot and loss curve represent this demonstration only.
- Experience includes Amazon and MrMed. Scroll through the Amazon system diagram or compare six example edits. The original engineering metrics come from the résumé.
- Projects has an archive of 25 entries, including two marked planned. Six projects have interactive walkthroughs. Software examples use fixed demonstration inputs.
- Writing links to the four original articles and separates the reading list. Keep the old deployment available until those posts are migrated.
- About contains the longer biography, education and events. Email and social links are available on every page.

## Editing

The generated HTML is ready to deploy. To regenerate it, edit `render.py` for the index pages, `stories.py` for case studies, `cards.json` for the project list, role links and highlights, or `excerpts.json` for the reading list, articles, events, social links and diagram. Run `python3 stories.py` from the repository root to refresh all pages. Regeneration uses Python's standard library and overwrites the HTML files only.

The homepage animation in `site/exchange.js` uses an ordered dither, a moving highlight and an interactive pixel field. The other styles and interactions live in `site/style.css`, `site/app.js`, `site/cases.js`, `site/landscape.js` and `site/field.js`. The landscape uses a projected 3D mesh, analytic derivatives, three update rules and device-adaptive detail. Visitors can drag the plot or use the arrow keys. Pause, reset and reduced motion are supported. Old study links redirect to their new paths.

The campus photo is from Krishna's original portfolio. The human and robotic hands, hummingbird, lamp and vision images are generated illustrations. Editing demonstrations use illustrative assets and the VLM study uses an example prompt. No private seller images or model outputs are included. The fonts folder includes the locally hosted subsets and their licenses. The downloadable BibTeX files identify publication years and DOIs.

## Repository checks

The committed HTML should match the generator output. Run these commands after making changes.

```sh
python3 stories.py
git diff --stat -- site
for file in site/*.js; do node --check "$file"; done
```

For the optional browser tests, start the local preview above. In another terminal on Linux with Node 22 or later, run the following commands.

```sh
npm install --no-save --package-lock=false puppeteer-core@24 @sparticuz/chromium@141
node tests/browser.cjs
```

Set `CHROME_BIN` to use your own Chrome executable. You can also pass a deployed URL ending in a slash as the first argument. The suite exercises the animations, interactive examples, navigation, legacy links and responsive layouts.

## Optional asset generation

The PDF and web fonts are already in `site/`. To rebuild those assets, install `reportlab`, `fonttools` and `brotli` in a Python virtual environment. Run `python3 tools/cv.py /path/to/fonts` to generate the résumé or `python3 tools/fonts.py /path/to/fonts` for the web font subsets. The fonts directory should contain the family directories and TTF filenames in `tools/fonts.py`, with an OFL.txt for each family.

Vercel can serve the checked-in site from the repository root using `vercel.json`. Regenerate and commit the HTML when changing the source data or templates.
