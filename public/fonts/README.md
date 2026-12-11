# Self-hosted fonts

| Family | Use | Weights | Files |
|---|---|---|---|
| Montserrat | Headings, buttons, labels | 600, 700, 800 (one variable file per script subset) | `montserrat-<subset>.<hash>.woff2` |
| Inter | Body text | 400, 500, 600 (one variable file per script subset) | `inter-<subset>.<hash>.woff2` |

- Source: Google Fonts, as downloaded by `next/font/google` on 8 Dec 2026. The files are byte-identical to the ones the site served before the move.
- Licence: both families are licensed under the SIL Open Font License, version 1.1 (https://openfontlicense.org). Montserrat: Copyright The Montserrat Project Authors. Inter: Copyright The Inter Project Authors.
- The `@font-face` rules are in `app/fonts.css`. Each subset has a `unicode-range`, so a browser downloads only the subsets a page uses. Every page today uses only the `latin` files, which `app/layout.tsx` preloads.
- File names carry a content hash, so `public/_headers` can cache `/fonts/*` for a year. If a file changes, change its name and update `app/fonts.css` and the preload list in `app/layout.tsx`.
