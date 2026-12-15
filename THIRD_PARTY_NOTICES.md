# Third-party notices

Code adapted from other projects, with the licence each one asks to keep with it. Packages installed through
`package.json` carry their own licences in `node_modules` and are not listed here.

## Interior, by ozzy (GitHub `ddoemonn`)

- Source: https://github.com/ddoemonn/interior (checked at commit `51e457bee0aa184b3e1cd11265f63c1f1626f5e2`,
  6 Dec 2026; the `LICENSE` file was added on 30 Jul 2026, the same day as the two components below).
- Found through 21st.dev: "Segmented Control" (component 23552) and "Loading Button" (component 23536) by
  `ddoemonn`. The code 21st.dev served matches `components/interior/segmented-control.tsx` and
  `components/interior/loading-button.tsx` in that repository (same structure and names; the differences are
  line formatting and later colour changes upstream).
- Adapted in Bloat Buddy as `src/components/save-button.tsx` (the Loading Button). The Segmented Control was adapted
  as `src/components/segmented-control.tsx` on branch `claude/bloat-21st-redesign` only; it is not on the Today pass
  branch, because the History screen it served has since been rebuilt on the publishing branch.

```
MIT License

Copyright (c) 2026 ozzy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Inter, by Rasmus Andersson and the Inter project authors

Used for: the app's typeface in the Silver redesign (DECISIONS.md choice 54). Two static WOFF files,
`public/fonts/inter-silver-400-599.woff` (Regular, served for weights 400 to 599) and
`public/fonts/inter-silver-600-900.woff` (Bold, served for weights 600 to 900), taken unchanged from the approved
Bloat-Silver reference package (revision dc37bf185e777712f031c5cf7ec220e3cd84eea0), where they are embedded.

Licence: SIL Open Font License, Version 1.1. The full licence text, as supplied with the reference package, is in
`public/fonts/Inter-OFL.txt` and is served with the fonts.
