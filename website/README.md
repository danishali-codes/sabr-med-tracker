# sabr.danishali.dev

The one-page website for Sabr. Plain HTML, CSS and a little JavaScript, hosted on Vercel.

- `public/`: the page, styles, fonts (Nunito, SIL Open Font License, served from this site) and icons.
- `build.mjs`: copies `public/` to `dist/` and checks that every screenshot belongs to one complete version. No fallback to old app images.
- `public/shots/0.22.0/`: native Android dark-mode screenshots from the [v0.22.0 layout verification](https://github.com/danishali-codes/sabr-med-tracker/actions/runs/47497301471), with synthetic sample data. The website theme does not change the app screenshots. On visual releases, capture the full gallery again and update the versioned paths and gallery label together.
- `api/latest.js`: the newest release's version and APK size, for the line under the download button.
- `api/download.js`: `/download` redirects to the newest release's APK, whatever its file name.

Both API routes ask GitHub on the server and are cached for 10 minutes, so the page itself never contacts GitHub. The site has no cookies, analytics or third-party requests, and its Content-Security-Policy only allows its own files.

## Run it locally

```bash
cd website
node build.mjs
npx serve dist        # the /download and /api routes need `npx vercel dev` instead
```

## Vercel settings

Root directory `website`. Everything else comes from `vercel.json`.
