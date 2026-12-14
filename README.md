# Dipesh Joshi | Portfolio

A React portfolio with a playable synthesizer, a chessboard, a pixel editor, work history, an interactive technology list, and a contact form.

## Local development

Use Node.js 22 and npm. Run `npm ci` to install the locked dependencies, then `npm start` to open the development server at [localhost:3000](http://localhost:3000).

| Command | Result |
| --- | --- |
| `npm test -- --watchAll=false --runInBand` | Runs the chess and pixel editor tests once |
| `npm run build` | Builds the production site in `build/` |
| `npm run standalone` | Builds the site and packages `design/sound-check.html` with local assets and chess engines |

The standalone file supports offline play. Sending a message through EmailJS and visiting external profiles require a connection.

## Editing content

- Update work history, tool notes, social links, and sample testimonials in [src/content.js](src/content.js). Keep sample quotes labeled until real recommendations are available.
- Replace [the resume](src/assets/Dipesh-Joshi-Resume.pdf) to update both downloads.
- The synth uses Web Audio. The background and playground source views are generated from the implementation at build time.
- Netlify publishes the `build/` directory from `master`. Keep the chess workers and their companion files together when serving the build.

## Chess engines

[Pawn](https://github.com/d3xvn/pawn) plays the opponent's moves after the initial setup. The [browser implementation and model](public/pawn) run in a Web Worker. See the [MIT license](public/pawn/LICENSE.txt).

Hints start a separate [Stockfish.js 19 Lite](https://github.com/nmrugg/stockfish.js/tree/v19.0.2) worker on demand. Serve the WebAssembly file as `application/wasm`. See [source and build information](public/stockfish/SOURCE.txt) and [GPLv3](public/stockfish/COPYING.txt).

[Logo sources](public/logos/sources.txt) and [font licenses](src/assets/fonts) are included.
