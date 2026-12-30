# @etiquetar/etiquetar-semver

A small, pure Semantic Versioning library and CLI driven by a YAML
configuration. No global state, no implicit file discovery.

## Requirements

- Node.js 22 or newer
- ESM only (`import`; no CommonJS `require`)

## Install

```sh
npm install @etiquetar/etiquetar-semver
```

## Library API

Three functions are exported from the package root:

```ts
import { nextVersion, readConfig, writeConfig } from "@etiquetar/etiquetar-semver";

// Read a YAML config file by explicit path, or get the built-in default.
const config = readConfig("etiquetar.yml");

// Validate and normalize a config object (pure, no I/O).
const sameConfig = writeConfig(config);

// Read, bump or retag, and render in one pure call.
nextVersion("1.2.3", { bump: "patch" }, sameConfig); // "1.2.4"
nextVersion("1.2.3", { format: "alpha" }, sameConfig); // "1.2.3-alpha.1"
```

- `readConfig(path?: string): VersionConfig` — parses the `version` section of
  a YAML file. Without a path, returns the built-in default
  (`{ format: "{major}.{minor}.{patch}" }`). It never searches the filesystem.
- `writeConfig(input?: unknown): VersionConfig` — validates a config object with
  Zod and returns it with defaults applied. `format` stays a string so configs
  round-trip through YAML.
- `nextVersion(current, change, config, options?): string` — `change` is either
  `{ bump: "major" | "minor" | "patch" }` or `{ format: "<name>" }`. `options.hide`
  overrides `config.hide` for one call (`null` removes it). Bumping promotes a
  prerelease to the stable core; retagging a named format advances `{code}` when
  the same format is reapplied, otherwise starts at 1.

Errors: `UnreadableVersionError` (input string does not match any template;
exposes `input` and `templates`) and `UnknownFormatError` (named format is not
defined; exposes `format` and `available`).

Types and schemas are also exported: `Version`, `VersionConfig`,
`VersionChange`, `NextVersionOptions`, `BaseTag`, `Hide`, `FormatPart`,
`ParsedFormat`, `TemplateInfo`, `PlaceholderAnalysis`, `versionConfigSchema`,
`baseFormatSchema`, `namedFormatSchema`, `formatNameSchema`, and the shared
constants (`BASE_TAGS`, `DEFAULT_FORMAT`, `HIDE_VALUES`, `NAMED_FORMAT_TAGS`,
`FORMAT_NAME`, `PLACEHOLDER_NAME`, `SEPARATOR`).

## Configuration

YAML is the only configuration format. The document has a `version` key; see
[`docs/etiquetar-semver.yml`](docs/etiquetar-semver.yml).

```yaml
version:
    format: "{major}.{minor}.{patch}"
    formats:
        release: "v{version}"
        alpha: "{version}-alpha.{code}"
    hide: minor
```

- `format` — a non-empty subset of `{major}`, `{minor}` and `{patch}`, each at
  most once. All literal text (prefix, separators and suffix) must be
  punctuation with no letters or numbers; `_` is allowed. Separators between
  tags may not be empty. Fallback: `{major}.{minor}.{patch}`.
- `formats` — optional named output formats. Each must contain `{version}`
  exactly once and may also use `{major}`, `{minor}`, `{patch}` and `{code}`.
  They are output only: they define no new variables. A format cannot expand
  to the base format alone, since it could not be read back unambiguously.
- `hide` — optional, `patch` or `minor`. Requires the hidden tags to be the
  last tags of `format` in canonical order (`minor` then `patch`). When that
  component and every less significant one is zero, they and their separators
  are dropped: `patch` renders `1.2.0` as `1.2`, `minor` renders `1.0.0` as `1`.

## CLI

The binary is published for CI workflows; its internals are not part of the
library's public exports.

```
etiquetar-semver [--config <path>|-c <path>] [--hide patch|minor] [--major|--minor|--patch | --format <name>] <version>
```

`--config` selects a YAML file. Without a change flag the version is read and
rendered unchanged. `--hide` overrides `version.hide` from the config file.

```sh
etiquetar-semver --patch 1.2.3
# 1.2.4

etiquetar-semver --config etiquetar.yml --major 1.2.3
# 2.0.0
```

## Development

```sh
npm ci
npm run check       # formatting, lint and import order
npm run typecheck
npm test
npm run build
npm run publint
```

See [`docs/workflows.md`](docs/workflows.md) for release rules.
