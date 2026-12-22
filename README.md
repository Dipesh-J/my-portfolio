# Dipesh Joshi | Portfolio

A React portfolio built around three working demos: ad budget approvals, lead follow-up and a workflow builder with undo and redo. It also has work history, side projects, a chess game and a contact form.

## Local development

Use Node.js 22 and npm. Run `npm ci` to install the locked dependencies, then `npm start` to open the development server at [localhost:3000](http://localhost:3000).

| Command | Result |
| --- | --- |
| `npm test -- --watchAll=false` | Runs the demo and chess tests once |
| `npm run build` | Builds the production site in `build/` |

## Editing content

- Work history, projects, skills and links live in [src/content.js](src/content.js).
- The demos are in [src/components/demos](src/components/demos). Their rules sit in `logic.js` with tests beside it, and all of their data is made up.
- Replace [the resume](src/assets/Dipesh-Joshi-Resume.pdf) to update every download link.
- `public/og.png` is the image shown when the site is shared.
- Netlify publishes the `build/` directory from `master`. Keep the chess workers and their companion files together when serving the build.

## Chess engines

[Pawn](https://github.com/d3xvn/pawn) plays the opponent's moves after the initial setup. The [browser implementation and model](public/pawn) run in a Web Worker. See the [MIT license](public/pawn/LICENSE.txt).

Hints start a separate [Stockfish.js 19 Lite](https://github.com/nmrugg/stockfish.js/tree/v19.0.2) worker on demand. Serve the WebAssembly file as `application/wasm`. See [source and build information](public/stockfish/SOURCE.txt) and [GPLv3](public/stockfish/COPYING.txt).

[Logo sources](public/logos/sources.txt) and [font licenses](src/assets/fonts) are included.
