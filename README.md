# @etiquetar/etiquetar-semver

A configurable Semantic Versioning tool, available as a CLI and as an ESM
library. It reads version strings, bumps a component and renders the result
using a format you define — including optional named formats and hidden
components.

> **Deprecated:** `runCli` (re-exported from the package root) and the CLI
> argument helpers are kept for backwards compatibility only. Library consumers
> should use the `functions` API (`nextVersion`, `parseConfig`, `readVersion`,
> `formatVersion`); `etiquetar` consumes this package through that API, never
> through the CLI. `runCli` will be removed in a future major release.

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
etiquetar-semver [--config <path>|-c <path>] [--hide patch|minor] [--major|--minor|--patch | --format <name>] <version>
```

The version is a positional argument. Use one component flag or `--format` to
change it; with neither, the version is read and rendered unchanged. With no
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

etiquetar-semver --format alpha 1.2.3
# 1.2.3-alpha.1

etiquetar-semver 1.2.3
# 1.2.3
```

A prefixed input such as `v1.2.3` needs a named format that consumes it (for
example `release: "v{version}"`); the built-in default does not match it.

`--config=<path>`, `--hide=<patch|minor>` and `--format=<name>` are accepted as
well. The extension selects the config parser: `.yaml`/`.yml`, `.json` or
`.toml`. `--hide` overrides the `version.hide` from the config file. Nothing is
hidden when the selected component is non-zero: `--patch 1.2.3 --hide patch`
prints `1.2.4`. A component must appear in `version.format`; otherwise the CLI
reports that the flag is unavailable.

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
It also drops the named format and code of a prerelease: bumping `1.2.3-alpha.4`
with `patch` promotes it to the stable core `1.2.4`. Use a `format` change to
create or advance a prerelease. `formatVersion` keeps only the base format;
`hide` removes components at render time. `bumpVersion` does not mutate its
input.

For most callers, `nextVersion` is the recommended entry point: it reads, bumps
or retags, and renders in one pure call, with optional per-call `config` and
`hide` overrides instead of global state.

```ts
import { nextVersion, parseConfig } from "@etiquetar/etiquetar-semver";

const config = parseConfig({
    format: "{major}.{minor}.{patch}",
    formats: { alpha: "{version}-alpha.{code}" },
});

nextVersion("1.2.3", { bump: "patch" }, { config }); // "1.2.4"
nextVersion("1.2.3", { format: "alpha" }, { config }); // "1.2.3-alpha.1"
```

Pass `hide: null` in the options to remove a configured `hide` for one call.
`runCli(argv, { config })` exposes the same flow to CLI adapters (deprecated;
use `nextVersion` instead); an explicit `config` in the options takes
precedence over `--config` in `argv`.

`formatNamedVersion` renders a named format, `retagVersion` applies the `{code}`
rules (first tag starts at 1, re-tag increments, channel switch resets), and
`tryReadVersion` returns a result instead of throwing. `UnreadableVersionError`
and `UnknownFormatError` carry the input, format name and available names. The
first is an **input error**: the string does not match any template in the
config. The second is a **configuration error**: the requested named format is
not defined. Consumers validating external input should treat them differently.
`createVersion(config)` binds all of these to one config for hosts that want no
global state at all.

### Main exports

| Area      | Functions                                                                                                                                                                                                                                                                                                       |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Config    | `loadConfig`, `parseConfig`, `loadConfigFile`, `readConfigFile`, `resolveConfig`, `loadJsonConfig`, `loadYamlConfig`, `loadTomlConfig`, `getConfig`, `getFormat`, `getFormats`, `getHide`, `setHide`, `getVisibleParts`, `formatTags`, `formatNames`, `hasFormat`, `defaultConfig`, `readConfig`, `resetConfig` |
| Version   | `readVersion`, `tryReadVersion`, `isVersion`, `bumpVersion`, `retagVersion`, `formatVersion`, `formatNamedVersion`, `renderVersion`, `nextVersion`, `createVersion`, `coreTemplate`, `coreTemplates`, `templateMatcher`, `versionCandidates`                                                                    |
| Templates | `analyzeTemplate`, `collectTemplateIssues`, `templateParts`, `splitFormat`, `visibleParts`                                                                                                                                                                                                                      |
| Errors    | `UnreadableVersionError`, `UnknownFormatError`                                                                                                                                                                                                                                                                  |
| Helpers   | `escapeRegExp`, `isRecord`, `renderParts`                                                                                                                                                                                                                                                                       |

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
