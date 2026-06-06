# bivariate-map-experiments

Stimuli for the eye-tracking experiments in Michalis Kantartjis's PhD dissertation. Each subdirectory is a self-contained [Observable](https://observablehq.com) notebook exported as a static module, so the maps can be served locally during a study session without depending on Observable's hosted runtime.

## Repository layout

There are 72 notebook folders organized into two phases:

- **Practice rounds** — `p1`, `p2`, `p3`
  - `<round>_practice_bivariate_interactive`
  - `<round>_practice_bivariate_static`
  - `<round>_practice_univariate_static`
- **Trial rounds** — `t1` through `t7`, each paired with a dataset and map type:
  - Datasets: `covid`, `air_pollution`, `polio`
  - Map types: `bivariate_interactive`, `bivariate_static`, `univariate_static`
  - e.g. `t3_covid_bivariate_interactive/`

Each notebook folder contains:

| File | Purpose |
| --- | --- |
| `index.html` | Entry point — open this in a browser |
| `index.js` | Observable inspector bootstrap |
| `<hash>@<rev>.js` | Compiled notebook module |
| `runtime.js` | Observable runtime |
| `inspector.css` | Default Observable styles |
| `files/` | Embedded data (CSVs, JSON) keyed by content hash |
| `package.json` | Metadata + link back to the source notebook on observablehq.com |
| `README.md` | Per-notebook description and the original Observable URL |

`server.js` at the repo root is a tiny Express endpoint (`POST /data` on port 3000) used to collect responses from the interactive notebooks during a session.

## Running a notebook locally

The notebooks are ES modules and need to be served over HTTP — opening `index.html` directly via `file://` will not work because of browser module-loading rules.

From inside any notebook folder:

```sh
npx http-server -p 8080
```

Then open <http://localhost:8080> and the notebook will load.

Any static server works (`python3 -m http.server 8080`, `serve`, etc.).

## Running the response-collection server

The interactive notebooks can POST observer responses to the bundled server.

```sh
npm install express
node server.js
```

The server logs every payload it receives at `POST http://localhost:3000/data`. Adjust `server.js` if you want to persist responses to disk or a database — by default it only logs to stdout.

## Re-importing a notebook from Observable

Each folder's `package.json` and `README.md` reference the source notebook on observablehq.com. To pull a fresh export, follow Observable's instructions:

```sh
npm install @observablehq/runtime@5
npm install https://api.observablehq.com/d/<notebook-id>@<rev>.tgz
```

## Citing

If you use these stimuli, please cite the dissertation:

> Kantartjis, M. *Eye-tracking studies of bivariate choropleth map reading.* PhD dissertation, University of Iowa.

## License

- Repository scaffolding (this README, `server.js`, layout): MIT — see [`LICENSE`](./LICENSE).
- Individual notebook exports: ISC, as issued by Observable — see the `LICENSE.txt` inside each notebook folder.
