# Dipesh Joshi | Portfolio

A React portfolio with a working marble machine mounted on the page. Each marble is a job (an invoice, an enquiry or an ad budget change). Real rules decide whether it gets through, waits for approval or drops out for a person to look at.

## Local development

Use Node.js 22 and npm. Run `npm ci`, then `npm start` to open the development server at [localhost:3000](http://localhost:3000).

| Command | Result |
| --- | --- |
| `npm test -- --watchAll=false` | Runs the machine, workflow and chess tests once |
| `npm run build` | Builds the production site in `build/` |

## Editing content

- Work history, projects, skills and links live in [src/content.js](src/content.js) and [src/components/Work.jsx](src/components/Work.jsx).
- Replace [the resume](src/assets/Dipesh-Joshi-Resume.pdf) to update every download link.
- `public/og.png` is the image shown when the site is shared.
- Netlify publishes the `build/` directory from `master`. Keep the chess workers and their companion files together when serving the build.

## The machine

Everything is in [src/machine](src/machine), and all of its data is made up.

| File | Job |
| --- | --- |
| `jobs.js` | The rules, wording and starting values for the three jobs |
| `track.js`, `curve.js` | The shape of the track, drawn on a 700 x 760 plan |
| `sim.js` | Moves the marbles. It has no graphics code, so it can be tested |
| `view3d.js` | Draws it with [three.js](https://threejs.org). The wall lines up with page pixels, so shadows fall on the real text |
| `Machine.jsx` | Runs the loop, and draws a flat version if WebGL is missing |
| `Pit.jsx`, `pile.js` | The marbles in the footer |

With reduced motion turned on, a job is worked out at once and only the result is drawn.

## Chess engines

[Pawn](https://github.com/d3xvn/pawn) plays the opponent's moves after the initial setup. The [browser implementation and model](public/pawn) run in a Web Worker. See the [MIT license](public/pawn/LICENSE.txt).

Hints start a separate [Stockfish.js 19 Lite](https://github.com/nmrugg/stockfish.js/tree/v19.0.2) worker on demand. Serve the WebAssembly file as `application/wasm`. See [source and build information](public/stockfish/SOURCE.txt) and [GPLv3](public/stockfish/COPYING.txt).

[Logo sources](public/logos/sources.txt) and the [Mona Sans license](public/fonts/Mona-Sans-LICENSE.txt) are included.
