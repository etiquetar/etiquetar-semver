# Workflows

## Quality (`quality.yml`)

Runs on every pull request update (`opened`, `synchronize`, `reopened`) and on
`workflow_dispatch`. A single read-only job installs dependencies once with
`npm ci` and runs each check once:

`npm ci` → `npm run format:check` → `npm run lint` → `npm run typecheck` →
`npm test` → `npm run build` → `npm run publint` → `npm run attw` →
`npm pack --dry-run` → `npm pkg fix` on a copy of `package.json` (the manifest
must need no correction).

The job has no write permissions (`permissions: {}`). Formatting is checked,
not auto-committed; contributors format locally with `npm run format`.

`attw` ignores only the `cjs-resolves-to-esm` rule, which is expected for an
ESM-only package.

## Library vs CLI boundary

`etiquetar` consumes `@etiquetar/etiquetar-semver` through the package root API
(`readConfig`, `writeConfig`, `nextVersion`), never through the CLI binary. The
`etiquetar-semver` bin is kept for CI workflows; its argument parser and
internal helpers are not exported from the package root.

## Publish (`publish.yml`)

Runs when a PR is **closed and merged** into the default branch (or manually on
`main`), only for the merged state. It deliberately does not repeat the quality
checks: it checks out the merge commit, installs dependencies with `npm ci`,
runs `npm run build` (needed because `dist/` is gitignored), then publishes.

After reading `name` and `version` from `package.json`, it queries
`npm view <name>@<version> version`. It publishes only when that exact version
is missing; any lookup failure other than `E404` stops the run. The dist-tag is
`latest` for stable versions and the prerelease channel (`alpha`, `beta`, `rc`,
`nightly`, ...) for prereleases; a prerelease without an identifiable channel
fails instead of being published as `latest`.

Publishing uses `npx --yes npm@11 publish --provenance --access public
--ignore-scripts --tag <tag>` with npm trusted publishing (OIDC). Node 22 ships
npm 10, which cannot do OIDC, so npm 11 is used only for the publish command.
No npm token is stored in the repository. `--ignore-scripts` avoids running
lifecycle scripts that would repeat checks or the build.

When (and only when) the publish succeeds, the workflow creates a GitHub
release `v<version>` with generated notes. If the tag already exists, the
release step is skipped. Permissions are limited to `contents: write` (tag and
release) and `id-token: write` (OIDC).

The npm trusted publisher must be configured for the
`etiquetar/etiquetar-semver` repository and the `publish.yml` workflow file
(the old `release.yaml` entry is no longer used), with the `npm publish` action
allowed. `package.json` declares the matching `repository.url`, which npm
requires for OIDC publishing. Provenance is generated automatically by npm for
OIDC publishes from a public repository.

## When to release

Cut a release when a meaningful set of changes is merged into `main`, not after
every commit. Pick the bump from what changed:

- `patch` — bug fixes, docs, internal changes; no public API change.
- `minor` — a new backwards-compatible feature or export.
- `major` — a breaking change to the public API.

### How to release

1. In a PR, bump the version without creating a tag:
   `npm version patch|minor|major --no-git-tag-version`, then commit the result.
2. Make sure the `Quality` run is green and merge the PR with squash.
3. `Publish` then publishes the new version and creates the `v<version>` GitHub
   release. If the version already exists on npm, both steps are skipped.
