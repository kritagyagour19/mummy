# Antigravity handoff

Run the shared app locally with Node.js 22.12 or newer. Start from the latest `main` in a separate checkout. Open a pull request from `antigravity/ui-support` to `main` with your changes. The first checkout can use the commands below.

```sh
git clone https://github.com/kritagyagour19/mummy.git mummy-antigravity
cd mummy-antigravity
git switch -c antigravity/ui-support
npm ci
npm run dev
```

If the branch already exists on GitHub, use `git switch --track origin/antigravity/ui-support` in the new checkout instead of creating a branch.

## Your four tasks

1. Write a short plain-language glossary in `docs/glossary.md`. Cover Lagna, Rashi, Nakshatra, Pada, Moolank, Bhagyank and the digit grid. Include the Hindi terms. Keep definitions short and leave out predictions.
2. Review visible English and Hindi labels on both screens. Record suggested corrections in `docs/label-review.md`, with current wording, proposed wording and screen name.
3. Refine `src/presentation/print.css` only. Use the existing report selectors. Print only the active result on A4, with the chart, tables and settings legible in grayscale. Keep browser save-as-PDF working. No new packages.
4. Test the navigation and both forms at 360, 390, 768 and 1440 pixels wide. Record issues, keyboard steps and browser names in `docs/ui-checks.md`. Use fictional entries. Report layout bugs for Codex to integrate.

## Ownership

Codex owns all calculation logic, data, time zones, validation, charts, UI integration, dependency files and tests. Keep these untouched. Vastu is reserved for later. No uploads of private lessons, birth data, saved reports or credentials to this public repository. Do not add a backend or deploy.

## Check before submitting

After installing with `npm ci`, run `npm run dev`. Run `npm test` and `npm run build` before the pull request. List the files you changed and any remaining issues. Keep the branch separate from main.
