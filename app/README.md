# WHO BUILDS AFRICA? — Explorer

The deployed site is a static HTML and JavaScript app served from the repository root.
It uses existing versioned releases under `data/releases/`, MapLibre GL JS, Natural
Earth boundaries (public domain), and Chart.js. No external map tiles are required.

## Local preview

From the repository root:

```sh
python3 -m http.server 8000
# Homepage: http://localhost:8000/
# Explorer: http://localhost:8000/app/
# List: http://localhost:8000/app/#mode=list
```

Homepage source: `scripts/site_templates/home.html` (regenerate with
`python scripts/build_site.py`). Shared visual tokens and page styles:
`assets/design-system.css`, `assets/home.css`, `assets/explorer.css`.
The explorer's markup, data and MapLibre integration remain in `app/index.html`.

Map, List and Table use the same project filters. List and Table remain usable if
the map library or WebGL is unavailable. Country, organization, analytics and
quality views retain their existing hash routes. Filters and project details
remain shareable; Map/List/Table preference is represented by `mode` in the hash.
Translations continue to load from `app/locales/`.

## Validation

Run `node --test tests/frontend.test.cjs` from the root for the dependency-free
static and data-backed JavaScript regression checks. Run the browser checks in
`tests/frontend-browser.cjs` after installing Playwright in a separate test
environment (see comments in the file). The production site has no npm runtime
or build requirement for this interface.

Changes on a design branch are for review; the upstream main deployment and
curated data are not modified.
