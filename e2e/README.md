# Browser tests

Playwright tests of the home page (hero, nav, projects, theme toggle, keyboard) and the 404 page, at phone (390×844) and desktop (1280×800) sizes. Each test also runs [axe-core](https://github.com/dequelabs/axe-core) on the page: serious or critical violations fail the final `accessibility` test, and the rest are listed.

```sh
cd e2e && npm install && npx playwright test
```

It serves the repo root with `python3 -m http.server` on port 4173 and uses the Chromium Playwright already has installed (`npx playwright install chromium` if it's missing). The site itself has no build step or dependencies; this folder is only for the tests. The Agent Keyboard widget is blocked during the tests because it's a third-party embed.
