# @etiquetar/etiquetar-semver

A configurable Semantic Versioning tool, available as a CLI and as an ESM
library. It reads version strings, bumps a component and renders the result
using a format you define — including optional named formats and hidden
components.

## Requirements

- Node.js 22 or newer
- ESM only (`import`; no CommonJS `require`)

## Install

As a library:

```sh
npm install @etiquetar/etiquetar-semver
```

As a CLI, installed locally or globally:

```sh
npm install --save-dev @etiquetar/etiquetar-semver
npm install --global @etiquetar/etiquetar-semver
```

You can also run it without installing:

```sh
npx @etiquetar/etiquetar-semver --patch 1.2.3
```

## CLI

```
etiquetar-semver [--config <path>|-c <path>] [--hide patch|minor] --major|--minor|--patch <version>
```

One component flag is required. The version is a positional argument. With no
configuration file, the built-in format `{major}.{minor}.{patch}` is used.

```sh
etiquetar-semver --patch 1.2.3
# 1.2.4

etiquetar-semver --config etiquetar.yml --major 1.2.3
# 2.0.0

etiquetar-semver --major 1.2.3 --hide patch
# 2.0

etiquetar-semver --major 1.2.3 --hide=minor
# 2
```

`--config=<path>` and `--hide=<patch|minor>` are accepted as well. The extension
selects the config parser: `.yaml`/`.yml`, `.json` or `.toml`. `--hide` overrides
the `version.hide` from the config file. Nothing is hidden when the selected
component is non-zero: `--patch 1.2.3 --hide patch` prints `1.2.4`.

The component must appear in `version.format`; otherwise the CLI reports that
the flag is unavailable.

## Configuration

Configuration lives under a `version` key. The same shape works in YAML, JSON
and TOML; see [`docs/etiquetar-semver.yml`](docs/etiquetar-semver.yml) for a
complete example.

```yaml
version:
    format: "{major}.{minor}.{patch}"
    formats:
        release: "v{version}"
        alpha: "{version}-alpha.{code}"
    hide: minor
```

- `format` — the base template. It contains a non-empty subset of `{major}`,
  `{minor}` and `{patch}`, each at most once. Literal text joins the markers
  (no letters or numbers; `_` is allowed). Separators belong to the marker
  before them, and trailing literal text is kept. Fallback:
  `{major}.{minor}.{patch}`.
- `formats` — optional named output formats. They may use `{version}`,
  `{major}`, `{minor}`, `{patch}` and `{code}`; repeated `{code}` markers must
  agree when reading. The matching key becomes `version.format`.
- `hide` — optional, `patch` or `minor`. When that component (and every less
  significant one) is zero, it drops them together with their separators:
  `patch` renders `1.2.0` as `1.2`, `minor` renders `1.0.0` as `1`. Non-zero
  components are always rendered.

Reading and rendering use the same configuration. A plain version such as
`1.2.3` yields only the three numbers; `1.2.3-alpha.4` matched against the
example above also yields `format: "alpha"` and `code: 4`. Absent components
are read as zero.

## Library

```ts
import {
    bumpVersion,
    formatVersion,
    loadYamlConfig,
    readVersion,
} from "@etiquetar/etiquetar-semver";

loadYamlConfig(`
version:
    format: "{major}.{minor}.{patch}"
    formats:
        alpha: "{version}-alpha.{code}"
`);

const version = readVersion("1.2.3-alpha.4");
// { major: 1, minor: 2, patch: 3, format: "alpha", code: 4 }

formatVersion(bumpVersion(version, "patch"));
// "1.2.4"
```

Loading is optional: reads fall back to the built-in default. Use
`loadConfig(object)` for an already-parsed object, `loadConfigFile(path)` to
dispatch by extension, or `loadJsonConfig`, `loadYamlConfig` and
`loadTomlConfig` for a document string. `resetConfig()` returns to the default.

The bump increments the chosen component and resets the less significant ones.
The output keeps only the base format; `hide` removes components at render
time. `bumpVersion` does not mutate its input.

### Main exports

| Area      | Functions                                                                                                                                                                                                                         |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Config    | `loadConfig`, `loadConfigFile`, `loadJsonConfig`, `loadYamlConfig`, `loadTomlConfig`, `getConfig`, `getFormat`, `getFormats`, `getHide`, `setHide`, `getVisibleParts`, `formatTags`, `defaultConfig`, `readConfig`, `resetConfig` |
| Version   | `readVersion`, `bumpVersion`, `formatVersion`, `coreTemplate`, `coreTemplates`, `templateMatcher`, `versionCandidates`                                                                                                            |
| Templates | `analyzeTemplate`, `collectTemplateIssues`, `splitFormat`, `visibleParts`                                                                                                                                                         |
| Helpers   | `escapeRegExp`, `isRecord`, `renderParts`                                                                                                                                                                                         |

Types include `Version`, `VersionConfig`, `BaseTag`, `Hide`, `FormatPart`,
`ParsedFormat`, `CliArgs`, `TemplateInfo` and `PlaceholderAnalysis`, along with
the Zod schemas and the shared constants.

## Development

```sh
npm ci
npm run check       # formatting, lint and import order
npm run typecheck
npm test
npm run build
npm run publint
```

See [`docs/workflows.md`](docs/workflows.md) for the quality and publish
workflows and the release rules.

## License

MIT
