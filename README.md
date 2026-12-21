# Useless Data Labs

**Data nobody asked for.**

An independent institute of unnecessary inquiry. Explore absurd everyday questions with transparent mathematics, interactive assumptions and downloadable results.

## Open the lab

Open `index.html` in a modern browser. No installation, server, API key, tracking, account, internet connection or external dependencies required.

For local development:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000.

## Studies

| Study | Method |
|---|---|
| The Sock Extinction Index | Expected surviving pairs under an independent sock-loss model |
| The Coffee Time Ledger | Cumulative time from assumed coffee breaks |
| The Scrolling Expedition | Cumulative thumb travel based on user-entered movement distance |
| The Queue Time Tax | Cumulative time spent waiting |
| The Coin Conspiracy | Exact probability of one or more successes across independent sequences |

Each study includes editable assumptions, a chart, the underlying formula and a CSV and Instagram PNG export (1080 × 1350 px, 4:5 portrait). Inputs stay in your browser. These are models, not measured real-world statistics; no studies claim scientific evidence about actual humans or laundry.

## Instagram graphics

Choose a study, adjust its assumptions, then select **Instagram PNG** to save a branded 1080 × 1350 portrait graphic with the current metrics, chart and assumptions. Graphics are generated entirely on-device using Canvas. Example cards are included in `examples/`.

## Creative collection

Open [the creative gallery](creative/index.html) from the repository version to view an illustrated editorial, a mock-scientific poster and a five-slide Instagram carousel. These are fixed, ready-to-post pieces using the default model inputs, while the analytical PNG button generates dynamic cards. Original AI-generated illustrations are in `creative/assets/`; examples have suggested captions and transparent model assumptions. To rebuild the fixed creative designs locally, install the optional Node package `@napi-rs/canvas` and run `node scripts/build-creative.cjs`. This is not needed to view the static site.

## Automated publishing

The [Instagram automation setup guide](automation/SETUP.md) describes the disabled-by-default GitHub Actions pipeline, professional-account setup, fact-first queue, one post per Istanbul calendar day, automated editorial checkpoint, single-image and carousel publishing, and fail-closed posting ledger. The current editorial policy is documented in [Fact-first operating policy](automation/FACT-FIRST.md). The older models remain available on the interactive website, but are not eligible for automatic Instagram publishing.

## Tests

Requires Node.js. From the repository root:

```sh
npm install
npm test
npm run preview
```

## Publish with GitHub Pages

1. Create a new repository named `useless-data-lab`.
2. Upload these files to the default branch.
3. In repository **Settings → Pages**, choose deployment from that branch, root folder.
4. Review the generated Pages address after deployment.

## Roadmap

- Add more model-based studies and actual open-data investigations with citations.
- Add alternate export layouts, including square posts and stories.
- Add a contribution template for proposing delightfully unnecessary questions.
- Add a seeded simulation mode and comparisons across assumptions.
- Choose a license before public distribution.

Project status: prototype v0.5.1. License intentionally not selected yet.
