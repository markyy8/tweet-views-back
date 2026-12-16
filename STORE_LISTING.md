# Store listing (Chrome Web Store / Edge Add-ons / Firefox Add-ons)

Copy-paste material for the store dashboards. Upload `dist/tweet-views-back-<version>.zip`
(build it with `npm run zip`).

## Name
Tweet Views Back

## Summary (132 chars max)
X removed view counts from the timeline. This puts them back on every post, exactly where they were. Free and open source.

## Description
X is rolling out a change that hides the view count on posts in your feed. The number still exists (open a post and it's there), so Tweet Views Back shows it again in each post's action bar, with X's own views icon and style.

• No extra requests: it reads the view counts X already sends to your browser.
• No data collection: nothing is stored, tracked or sent anywhere.
• Tiny and open source: one file of plain JavaScript, no dependencies.
• Numbers formatted like X does (12.3K, 1.2M) in your language.

Source code: https://github.com/markyy8/tweet-views-back

Not affiliated with or endorsed by X Corp.

## Category
Social & Communication

## Single purpose
Shows the view count of each post in the X (Twitter) timeline, which X no longer displays there.

## Permission justification
- Host access to x.com / twitter.com: the extension only runs on X pages, where it reads the view counts already included in the page's own data and draws them on each post.
- No other permissions are requested.

## Data usage
Does not collect or use any user data. (Tick "No" for every data type.)

## Privacy policy URL
https://github.com/markyy8/tweet-views-back/blob/main/PRIVACY.md

## Assets
- Icon 128×128: `extension/icons/icon128.png`
- Screenshot 1280×800: `assets/store/screenshot-1280x800.png`
- Small promo tile 440×280: `assets/store/tile-440x280.png` (`node scripts/store-tile.mjs`)
