# Cultural Passbook: the PlugServices guest portal

A dark, mobile-first redesign of `guest.plugservices.ca`. It lives beside the production backup in
`public/`, which it does not change. **Nothing here is deployed.**

| File | What it is |
|---|---|
| `dist/portal-guest.html` | The live portal: one file, wired to the existing guest endpoints. Contains no sample data. |
| `dist/preview.html` | The same portal with sample data ("Amara N."). Open it in a browser. |
| `src/` | Source. `app.js` draws the page; `api-live.js` and `api-demo.js` are interchangeable back ends. |
| `test/run.mjs` | Browser tests for both files. |

```
node passbook/build.mjs      # no dependencies
node passbook/test/run.mjs   # needs playwright; also decodes the QR codes if jsqr is installed
```

## Putting it live

1. In the live site's repository, replace `portal-guest.html` with `dist/portal-guest.html` on a branch.
2. The guest endpoints answer only to the real address, so a deploy preview cannot sign anyone in.
   Test with one real guest account straight after release, and keep the old file ready to restore.
3. Check: email link, both ticket codes at a real scanner, transfer link, newsletter preferences link, sign out.

The live file handles every link the current portal does: `?token=`, `?transfer=&t=`, `?prefs=1`,
`?e=&t=` and `?join=1`. It uses the same session and offline ticket cache, so signed-in guests stay signed in.

It does not load `site.js`, `site-portal.js` or `sentry.js`. Analytics, error reporting and the
"install app" prompt that come from those files must be added back if they are wanted.

## Preview only, until a server side exists

| Button | Needs |
|---|---|
| Add to Apple Wallet | Apple Developer account and a pass-signing certificate |
| Add to Google Wallet | Google Wallet issuer account |
| Download High-Res (All Photos) | An endpoint that builds a ZIP. The live file links to the full gallery instead. |
| Instant transfer with a new code | An endpoint that completes it at once. The live file uses today's email confirmation. |

Each is a flag at the bottom of `src/api-live.js`; the button is hidden while its flag is off.

## Third-party files

`src/vendor/qrcode.js` (qrcode-generator, MIT) and Plus Jakarta Sans (SIL Open Font License, included).
The sample photos are crops from the design mock-up, enlarged. They appear only in the preview.
