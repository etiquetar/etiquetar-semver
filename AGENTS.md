# Repository guidelines

## Simplicity first

- Prefer the shortest clear solution. Readability beats cleverness.
- Use `reduce`, `find` and similar helpers when they remove boilerplate, never
  just to look compact. If a plain loop is easier to read, use the loop.
- Keep functions small and single-purpose. Name things after what they do.
- Do not add abstractions, options or dependencies before there is a real need.

## No duplication

- Every value and rule has one source of truth.
- Reuse helpers from `src/types/` and `src/functions/` instead of rewriting them.
- Defaults live in the Zod schemas; do not copy them into other files.
- Checks and build steps are declared once in the workflows.

## Where features live

- Public behavior belongs in `src/functions/`, one file per feature. Export it
  from `src/functions/index.ts` and then from `src/index.ts`.
- Types and schemas stay in `src/types/`: they describe data, not behavior.
- Tests sit next to the feature they cover: `feature.ts` → `feature.test.ts`.

## Issues and planning

- Read the open issues before starting non-trivial work and create one when the
  work is not tracked yet.
- Every issue carries an area label (`area:cli`, `area:config`, `area:mapper`,
  `area:format`) and an impact label: `impact:breaking` (major),
  `impact:feature` (minor) or `impact:fix` (patch). Use `target:1.0.0` for work
  planned for that release.
- Keep the issue list current: close finished issues, update descriptions and
  link pull requests to the issues they implement.
- Choose the version bump of a pull request from the impact label of its issue.

## One function per module

- Every named function gets its own file with its own JSDoc, including internal
  helpers of a feature. Group the files of one feature in a folder and re-export
  them from its `index.ts` and from `src/functions/index.ts`.
- Trivial facilitators that only delegate to another function (for example
  `getFormat` or `getFormats`, which just read `getConfig().format`) may share
  one module.
- State helpers that only set, get or clear a value may share their store module.

## Language

- Everything in this repository is in English: code, identifiers, comments,
  docs, tests and commit messages.

## Good practices

- Validate external input with the existing schemas and treat loaded config as
  read-only. Reads work without `loadConfig()` by falling back to the built-in
  default.
- Use `npm ci` for reproducible installs. `format:check`, `lint`, `typecheck`,
  `test`, `build` and `publint` must pass before merging.
- Do not commit generated output (`dist/`, `coverage/`) and do not repeat checks
  in publish lifecycle scripts.
- Keep workflows scoped: quality checks on pull requests, publishing after merge.
- Never store tokens in the repository; use npm trusted publishing (OIDC).

## Pull requests by agents

When an agent opens a pull request, append the agent as a co-author at the end so
the tool used is explicit:

```text
Co-Authored-By: opencode-agent[bot] <opencode-agent[bot]@users.noreply.github.com>
```
