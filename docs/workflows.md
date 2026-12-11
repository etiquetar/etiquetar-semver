# Workflows

## Quality and publish

`.github/workflows/publish.yml` is the only workflow. It runs on pushes to the
default branch (`main`) and on `workflow_dispatch`, using a single job so that
dependencies are installed once with `npm ci` and each check runs once:

`npm ci` → `npm run format` → `npm run lint` → `npm run typecheck` → `npm test`
→ `npm run build` → `npm run publint` → `npm pack --dry-run`.

`attw` is intentionally not part of the gate: the project is ESM-only and the
current check reports CommonJS-only incompatibilities. Run `npm run attw`
manually when needed.

### Formatting commits

The default branch is protected by a ruleset that requires a Pull Request,
squash merges, linear history, no force pushes and no deletions, with no bypass
actors. Direct commits from Actions are therefore not possible. When `npm run
format` changes tracked files, the workflow stages only those paths, commits
them as `github-actions[bot]` with the message `style: apply automated
formatting` on a unique `ci/auto-format-*` branch and opens a PR against the
checked-out branch. Merge
that PR with squash to incorporate the formatting. The workflow only triggers on
pushes to `main` and on manual runs, so the side-branch push cannot create a loop.
If formatting makes no changes, no commit or PR is created.

### Publishing

After all checks, the workflow reads `name` and `version` from `package.json`
and queries `npm view <name>@<version> version`. It publishes only when that
exact version is missing; any lookup failure other than `E404` stops the run.
The dist-tag is `latest` for stable versions and the prerelease channel (`alpha`,
`beta`, `rc`, `nightly`, ...) for prereleases; a prerelease without an
identifiable channel fails instead of being published as `latest`.

Publishing uses `npm publish --provenance --access public --ignore-scripts --tag
<tag>` with npm trusted publishing (OIDC). Node 22 ships npm 10, so npm 11 is used
just for the publish command. No npm token is stored in the repository. All
checks and the build already ran explicitly; `--ignore-scripts` prevents lifecycle
scripts from repeating them.

### When to release

Cut a release when a meaningful set of changes is merged into `main`, not after
every commit. Pick the bump from what changed:

- `patch` — bug fixes, docs, internal changes; no public API change.
- `minor` — a new backwards-compatible feature or export.
- `major` — a breaking change to the public API.

### How to release

1. In a PR, bump the version without creating a tag:
   `npm version patch|minor|major --no-git-tag-version`, then commit the result.
2. Merge the PR into `main` (squash is required by the ruleset).
3. The workflow verifies quality, proposes formatting when needed and publishes
   the new version automatically. If the version already exists on npm, it skips
   publication.

The npm trusted publisher must be configured for the
`etiquetar/etiquetar-semver` repository and the `publish.yml` workflow file; the
old `release.yaml` publisher entry is no longer used. `package.json` declares the
matching `repository.url`, which npm requires for OIDC publishing, and must allow
the `npm publish` action for that trusted publisher. Provenance is generated
automatically by npm for OIDC publishes from a public repository.
