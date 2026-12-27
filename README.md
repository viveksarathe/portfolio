# Vivek Sarathe’s portfolio

[Open the portfolio](https://viveksarathe.tech/) · [Play Ember Bay](https://viveksarathe.tech/ember-bay.html)

## Selected work

- [Krikbuzz Live](https://github.com/viveksarathe/krikbuzz-live) is a simulated real-time cricket match centre with durable sequence replay, Redis/WebSocket fan-out, predictions and grounded AI answers. [Live app](https://krikbuzz.com/).
- [CP Puzzles](https://github.com/viveksarathe/CP-Puzzle.com) is a mobile-first algorithm puzzle game with versioned server-side grading and transaction-safe friend challenges. [Play](https://cp-puzzles.vercel.app/).

- [Sahuji Papad](https://github.com/viveksarathe/sahujipapad) is an e-commerce storefront with Razorpay checkout and an admin dashboard.
- [DevForge Recovery Console](https://github.com/viveksarathe/devforge-key-identity-guard) demonstrates device revocation and recovery from an interrupted key rotation.
- [Java Shell](https://github.com/viveksarathe/shell-java) is a Unix-style Java shell with pipes, redirection, and background jobs.
- [YAML Multi-Agent Engine](https://github.com/viveksarathe/YAML-based-Multi-Agent-AI-orchestrator-Engine) runs agent workflows defined in YAML.

## Preview locally

Serve the repository over HTTP, then open `index.html` for the homepage or `ember-bay.html` for the playable world.

The homepage starts from `stats.json` and checks the `portfolio-data` branch for newer snapshots. The [stats workflow](.github/workflows/portfolio-stats.yml) is configured to run daily. To update the bundled snapshot locally, run `node scripts/refresh-stats.mjs`. The language chart counts each owned public repo by its primary language and excludes forks and archived repos.
