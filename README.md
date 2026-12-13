# Vivek Sarathe’s portfolio

[Open the portfolio](https://viveksarathe.tech/) · [LinkedIn](https://www.linkedin.com/in/viveksarathe/)

## Selected work

- [Sahuji Papad](https://github.com/KillerMeritus/sahujipapad) — e-commerce storefront with Razorpay checkout and an admin dashboard.
- [DevForge Recovery Console](https://github.com/KillerMeritus/devforge-key-identity-guard) — team hackathon project demonstrating device revocation and recovery from interrupted key rotation.
- [Scaler Bus App](https://github.com/KillerMeritus/Scaler-bus-app) — campus transport tracker with live GPS and student, driver, and admin views.

Serve the repository over HTTP to preview the portfolio. `index.html` is the homepage and `ember-bay.html` opens the playable world. The homepage ships with `stats.json` and fetches any newer snapshot from the `portfolio-data` branch. The **Refresh public portfolio stats** workflow runs daily after it reaches the default branch and can also be run from Actions. Each source keeps its last successful refresh date. GitHub language counts use the primary language of each owned public repo, excluding forks and archived repos. To refresh the bundled snapshot locally, run `node scripts/refresh-stats.mjs`.
