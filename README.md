# DCO.io

Marketing site for DCO.io — an AI, software, automation and marketing studio
based in Doboj, Bosnia and Herzegovina.

**Live:** https://dco-io.vercel.app

## Stack

Static HTML, CSS and vanilla JavaScript. No build step, no dependencies,
no framework. Deployed on Vercel from the `main` branch.

```
index.html            single page, all sections
assets/css/style.css  design tokens + components
assets/js/app.js      language switch, nav, service index, calculator, form
assets/js/globe.js    hero globe (canvas)
assets/img/           logo, icons, Open Graph image
vercel.json           caching + security headers
```

## Working on it locally

Any static server will do:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Things worth knowing

- **Bilingual.** Every translatable string carries `data-en` and `data-sr`
  attributes; `app.js` swaps `textContent` on toggle. English is the default.
  When adding copy, add both attributes or the string will vanish on switch.
- **The contact form has no backend.** It validates, then opens the visitor's
  mail client with the message prefilled. To wire up a real endpoint, replace
  the `setTimeout` block in `app.js` (marked with a comment) with a `fetch()`
  to Formspree, Resend or a Vercel function.
- **Colour per service** is set by the `data-c` attribute on each
  `.svc` element and resolved through the `--c` custom property.
- **Motion** is confined to one page-load sequence plus the globe. Everything
  else moves only in response to a click, and all of it is disabled under
  `prefers-reduced-motion`.

## Licence

All rights reserved. Logo and brand assets are property of DCO.io.
