<p align="center">
  <img src="assets/icon.svg" width="96" alt="Tweet Views Back icon">
</p>

<h1 align="center">Tweet Views Back</h1>

<p align="center">
  <b>X removed view counts from the timeline. This puts them back. 📊</b><br>
  Free, open source, and nothing leaves your browser.
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="PRIVACY.md">Privacy</a>
</p>

<p align="center">
  <img src="assets/before-after.png" alt="The same posts before and after: view counts are back in the timeline" width="900">
</p>

---

X is rolling out a change that hides the view count on posts in your feed. The number still exists: open any post and it's there. **Tweet Views Back** shows it again in the action bar of every post, exactly where it used to be, with the same icon and the same style.

- ⚡ **No extra requests.** It reads the view counts X already sends to your browser.
- 🔒 **No data collection.** Nothing is stored, tracked or sent anywhere.
- 🪶 **Tiny.** One file of plain JavaScript, about 200 lines, with no dependencies. [Read it](src/tweet-views-back.js).
- 🎚️ **On/off switch.** Click the extension icon to hide or show views instantly, no reload.
- 🌍 **Your language.** Numbers are formatted like X does (`12.3K`, `1.2M`) in your locale.

## Install

### Chrome, Edge, Brave, Arc, Opera

> Chrome Web Store listing coming soon. Until then, install it manually (takes 30 seconds):

1. Download **`tweet-views-back-x.y.z.zip`** from the [latest release](https://github.com/markyy8/tweet-views-back/releases/latest) and unzip it.
2. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the unzipped folder.
5. Reload x.com. Done.

### Firefox

Firefox Add-ons listing coming soon. Meanwhile, use the userscript below.

### Userscript (Tampermonkey / Violentmonkey, any browser)

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Click here: **[Install userscript](https://raw.githubusercontent.com/markyy8/tweet-views-back/main/userscript/tweet-views-back.user.js)**
3. Reload x.com.

## How it works

The X web app loads your timeline through its own GraphQL API, and every post in those responses still includes `views.count`. The extension:

1. Listens to the responses the page already receives (it wraps `fetch` and `XMLHttpRequest` in the page and reads a copy of the response).
2. Keeps a map of `post id → view count`.
3. Adds the views button back to each post's action bar, cloned from the buttons next to it so it matches X's look in light, dim and dark mode.

If X still shows views on a post (for example, the rollout hasn't reached you yet), the extension leaves it alone.

## Development

```bash
git clone https://github.com/markyy8/tweet-views-back
cd tweet-views-back
npm install          # only needed to regenerate icons
npm run build        # src/ → extension/content.js + userscript
npm run zip          # build + dist/tweet-views-back-<version>.zip
```

All the logic is in [`src/tweet-views-back.js`](src/tweet-views-back.js). Edit it, run `npm run build`, then reload the unpacked extension.

To release: bump `version` in `package.json` and `extension/manifest.json`, commit, then push a `vX.Y.Z` tag. GitHub Actions builds the zip and attaches it to a release.

## Contributing

X changes its markup often. If the views stop showing up or look off, please [open an issue](https://github.com/markyy8/tweet-views-back/issues) with a screenshot. PRs are welcome.

## Disclaimer

Not affiliated with or endorsed by X Corp. "X" and "Twitter" are trademarks of their respective owners.

## License

[MIT](LICENSE). Made by [@markyy8](https://github.com/markyy8).
