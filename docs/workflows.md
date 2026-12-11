# Workflows

## Auto-fix and checks

`.github/workflows/autofix.yml` runs on every branch push. `npm run standardize`
applies Biome's format, lint and import fixes; then typecheck, lint and tests
verify the result. If any tracked file changed, the workflow commits it as
`chore: apply automated fixes [skip ci]`. The `[skip ci]` marker stops the
commit from triggering the workflow again.

## Release

`.github/workflows/release.yaml` runs when a tag such as `v0.2.0` is pushed.
It checks that the tag matches the version in `package.json`, publishes to npm
with provenance via trusted publishing (no npm token in the repository), and
creates a GitHub release with generated notes. `npm publish` runs the script
`prepublishOnly`, which already does typecheck, tests, Biome checks, build and
`publint`. The version must not already exist on npm.

### When to release

Cut a release when a meaningful set of changes is merged into `main`, not after
every commit. Pick the bump from what changed:

- `patch` — bug fixes, docs, internal changes; no public API change.
- `minor` — a new backwards-compatible feature or export.
- `major` — a breaking change to the public API.

### How to release

1. In a PR, bump the version without creating a git tag:
   `npm version patch|minor|major --no-git-tag-version`, then commit the result.
2. Merge the PR into `main` and pull it locally.
3. Tag the merge commit and push the tag:
   `git tag -a vX.Y.Z -m "vX.Y.Z"` then `git push origin vX.Y.Z`.
4. The workflow publishes the npm package and creates the GitHub release.

`package.json` must hold the same version as the tag. The npm trusted publisher
must be configured for the `etiquetar/etiquetar-semver` repository and the
`release.yaml` workflow file.
