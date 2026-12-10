---
name: deploy
description: Ship the current branch to production (GitHub Pages) by merging it into main. Only when the user runs /deploy.
disable-model-invocation: true
---
Pushing to `main` is the deploy: `.github/workflows/deploy.yml` runs tests, builds and publishes to https://caruales.github.io/CMNH/.

1. Make sure the working tree is clean. If not, stop and ask.
2. Run `npm test` and `npm run build`. Stop on any failure and show it.
3. Report the gzipped size of `dist/assets/*.js` + `*.css`. The spec targets under 60 KB and must never pass 100 KB; if it is over 60 KB, say so and ask before going on.
4. If the branch has an open PR, merge it on GitHub. Otherwise ask before merging into `main` and pushing.
5. Watch the "Deploy to GitHub Pages" workflow run until it finishes and report the result with its link. If it fails, show the failing step's log; do not retry by pushing again.
