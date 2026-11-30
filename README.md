# ZeroSMP — Season 2 Site

A static, no-build website for the ZeroSMP Minecraft server. Plain HTML, CSS and JavaScript, so it runs on GitHub Pages with no setup.

## Structure

```
zerosmp-site/
├── index.html        # page structure and content
├── css/style.css     # all styling (theme colours are CSS variables at the top)
├── js/main.js        # interactivity (nav, copy IP, countdown, filters, signup)
├── js/background.js  # animated starfield background
├── .nojekyll         # tells GitHub Pages to serve files as-is
└── README.md
```

## Before you publish: edit these

Open `js/main.js` and change the `CONFIG` block at the top:

| Setting | What to put |
|---|---|
| `serverIp` | Your real server address, e.g. `play.yourserver.net` |
| `season2Launch` | Season 2 launch date and time in local time, e.g. `'2027-03-15T18:00:00'` |
| `signupEndpoint` | A form backend URL (Formspree, Google Apps Script, your own API). Leave `''` to store emails in the browser only, for testing |

Also update the text in `index.html` (features, roadmap, rules, FAQ) to match what you are actually building.

Need a different look? Change the colours in `:root` in `css/style.css`.

## Put it on GitHub Pages

1. Create a new repository on GitHub, for example `zerosmp-site`. Make it **public**.
2. Upload the contents of this folder to the repository root. Keep the same folder layout. Include the hidden `.nojekyll` file.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose branch **main** and folder **/ (root)**, then save.
5. After a minute or two, your site is live at `https://<your-username>.github.io/zerosmp-site/`.

To use a custom domain, add it under **Settings → Pages → Custom domain** and set the DNS records GitHub shows you.

## Notes

- The "Get Notified" form does not send emails until you set `signupEndpoint`.
- Server status is shown as "Offline until Season 2 launches". Change the text in `index.html` (`#statusText`) when the server goes live, or wire it to a live status API.
- Google Fonts (Orbitron, Inter) load from the internet. The site still works without them, using fallback fonts.
- ZeroSMP is a fan-made project and is not affiliated with Mojang or Microsoft.
