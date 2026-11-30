# ZeroSMP — Season 2

A static teaser site for the ZeroSMP Minecraft survival server. Pure HTML, CSS and vanilla JavaScript — no build tools, no frameworks, no dependencies.

![Status](https://img.shields.io/badge/season%202-coming%20soon-a21cf0)

## Structure

```
.
├── index.html          # All page content
├── css/
│   └── style.css       # All styling
├── js/
│   ├── main.js         # Config + all interactivity
│   └── background.js   # Canvas starfield
├── README.md
└── .nojekyll           # Tells GitHub Pages to serve files as-is
```

## Configuration

Open `js/main.js` and edit the `CONFIG` object at the top:

```js
const CONFIG = {
  serverIp: 'play.yourserver.net',
  season2Launch: '2027-01-01T00:00:00+06:00',
  signupEndpoint: '', // POST target — empty = localStorage
  typedPhrases: [
    'Survive the night. Build the legend.',
    'A brand-new world is loading.',
    'Zero resets. Infinite stories.'
  ]
};
```

| Key | What it does |
| --- | --- |
| `serverIp` | Shown in the hero, the drawer and copied by every **Copy IP** button |
| `season2Launch` | ISO-8601 date the countdown targets. Past dates flip the badge to “Live Now” |
| `signupEndpoint` | If set, emails are `POST`ed as `{ "email": "…", "source": "zerosmp-site" }`. If empty, they are saved to `localStorage` under `zerosmp:signups` |
| `typedPhrases` | Rotating typewriter taglines in the hero |

## Run locally

Any static file server works:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly from disk mostly works, but the clipboard API needs an `https://` or `localhost` origin.

## Deploy to GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the `main` branch and the `/ (root)` folder, then save.
5. Wait for the Pages build — the site is live at `https://<user>.github.io/<repo>/`.

No workflow, build step or environment variables are required. The Google Fonts `Orbitron` and `Inter` load from `fonts.googleapis.com`; if the site must work fully offline, self-host those two families and swap the `<link>` in `index.html` for local `@font-face` rules.

## Features

- Sticky blurred top bar with hamburger, logo, S2 badge and Notify CTA
- Slide-out drawer with overlay, focus trap, Esc-to-close and staggered links
- Animated CSS logo, pulsing S2 tag and typewriter tagline
- Copy-to-clipboard server IP with toast feedback
- Live countdown driven by `CONFIG.season2Launch`
- Announcement card, about cards with pointer tilt, filterable Season 2 features
- Vertical roadmap timeline, native `<details>` rule and FAQ accordions
- Email signup with regex validation, loading spinner, inline errors and success state
- Canvas starfield, scroll-reveal animations and floating back-to-top button
- Fully responsive down to 320 px with a wrapped 2 × 2 countdown on tiny screens
- Accessible: semantic landmarks, `aria-expanded` hamburger, visible focus styles and `prefers-reduced-motion` support

## Notes

- Signups with an empty `signupEndpoint` live only in the visitor's browser. Connect a real endpoint (a form service, Cloudflare Worker, Formspree, etc.) to collect them.
- The background canvas turns off completely for visitors who prefer reduced motion.
- ZeroSMP is a fan project and is not affiliated with Mojang Studios or Microsoft.
