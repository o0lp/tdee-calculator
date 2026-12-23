# tdee-calculator

A free, dependency-free web starter for estimating daily energy needs, with
clearly labeled placeholders for a future nutrition planning platform and iOS app.

## Run locally

Use Node.js 22 or newer. No installation, API keys, database, or paid services
are required.

```sh
npm start
```

Open http://localhost:3000. Refresh the browser after editing files. Set `PORT`
to use another port, or `HOST=0.0.0.0` to expose the development server for
container/remote port forwarding. Only do this on a trusted development network.

```sh
npm test
npm run check
```

The app uses plain HTML, CSS, and JavaScript to keep this first iteration small
and cost-free. `public/calculator.js` separates calculations from the UI for a
future framework migration. The Node server is a local development convenience;
the contents of `public/` can be served by a static host, with the same security
headers configured on that host. Deploy at the site root, not a nested URL path.

## Available now

- Adult Mifflin-St Jeor resting-energy and activity-based TDEE estimates.
- Metric and imperial inputs, with measurement conversion when switching units.
- A visual energy breakdown and general adult macronutrient reference ranges,
  not personalized macro targets.
- Responsive layout, accessible form labels, validation, and clear/reset behavior.

All calculations run in the browser. Measurements are not sent to the server,
stored locally, or saved to an account. Reloading or clearing removes the
displayed estimate. There are no trackers, external fonts, paid APIs, or runtime
dependencies. The development server handles page/asset requests but receives
no calculator inputs.

This is an educational estimate for adults, not medical advice. It is not
intended for pregnancy, breastfeeding, clinical nutrition, or pediatric use.
No weight-loss prescription or micronutrient adequacy assessment is generated.

## Planned enhancements

Goals and trend tracking, recipes, micronutrient insights, Google/Apple login,
saved plans, and iOS are **placeholders only**, with no integrations connected.

See the [product roadmap and delivery playbook](docs/ROADMAP.md) for the proposed
longer-term stack, safeguards, and delivery phases.