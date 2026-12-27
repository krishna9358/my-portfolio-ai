# Krishna Mohan · Engineering and applied science

[Open the portfolio](https://krishna-mohan-ai.vercel.app/)

The site is a static, multi-page portfolio. Serve the contents of `site/` at the web root. No bundler, database or API key is required.

## Local preview

Run `python3 -m http.server 8000 -d site` in the repository root and open [localhost](http://localhost:8000/). Use a web server so root-relative assets, folder links, the particle sampler and the clipboard work. On Vercel, deploy the contents of `site/` to the krishna-mohan-ai project.

## Guide

- The homepage leads with Amazon and MrMed, followed by research, selected engineering projects and recognition. The animated hands respond to touch and pointer movement. Previous role-specific URLs take readers to the matching section.
- The research index links to the VLM study under review, three publications and the standalone [optimizer lab](https://krishna-mohan-ai.vercel.app/research/optimization/).
- Experience includes a six-workflow Amazon case study and MrMed’s dashboards, support assistant and editor.
- Projects contains 17 entries, including seven interactive walkthroughs. The examples use demonstration inputs.
- [Writing](https://krishna-mohan-ai.vercel.app/writing/) hosts four original articles and a separate external reading list. All article text is server-rendered at build time. The examples run entirely in the browser.
- About contains the longer biography, education and events. Email and social links are available on every page.

## Editing

The generated HTML is ready to deploy. To regenerate it, edit `render.py` for the index pages, `stories.py` for case studies, `cards.json` for project metadata, `articles.py` for the blog and `excerpts.json` for the reading list, events, social links and diagram. Home and article styles are in `site/home.css` and `site/writing.css`. Edit `site/writing.js` for the interactive article figures. Run `python3 stories.py` from the repository root to refresh all pages. Regeneration uses Python's standard library and overwrites the HTML files only.

The homepage animation in `site/exchange.js` uses an ordered dither, a moving highlight and an interactive pixel field. The other styles and interactions live in `site/style.css`, `site/app.js`, `site/cases.js`, `site/landscape.js` and `site/field.js`. The landscape uses a projected 3D mesh, analytic derivatives, three update rules and device-adaptive detail. Visitors can drag the plot or use the arrow keys. Pause, reset and reduced motion are supported. Old study links redirect to their new paths.

The campus photo is from Krishna's original portfolio. The human and robotic hands, hummingbird, lamp and vision images are generated illustrations. Editing demonstrations use illustrative assets and the VLM study uses an example prompt. No private seller images or model outputs are included. The fonts folder includes the locally hosted subsets and their licenses. The downloadable BibTeX files identify publication years and DOIs.

## Repository checks

The committed HTML should match the generator output. Run these commands after making changes.

```sh
python3 stories.py
python3 tests/links.py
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

All résumé buttons use the public Google Docs link in `resume_url` in `render.py`. The archived PDF and web fonts are in `site/`. To rebuild those assets, install `reportlab`, `fonttools` and `brotli` in a Python virtual environment. Run `python3 tools/cv.py /path/to/fonts` to generate the résumé or `python3 tools/fonts.py /path/to/fonts` for the web font subsets. The fonts directory should contain the family directories and TTF filenames in `tools/fonts.py`, with an OFL.txt for each family.

Vercel can serve the checked-in site from the repository root using `vercel.json`. Regenerate and commit the HTML when changing the source data or templates.
