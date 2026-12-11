/**
 * Shared vocabulary for the version configuration templates.
 *
 * A template is built from `{name}` markers and literal text. Marker
 * characters are reserved: `{` and `}` delimit a name, and `_` is legal
 * inside one. Everything else is literal text, used as a separator.
 */

/** Fallback for `version.format` when the user omits it. */
export const DEFAULT_FORMAT = "{major}.{minor}.{patch}";

/** Tags the base `format` must contain, each exactly once. */
export const BASE_TAGS = ["major", "minor", "patch"] as const;
export type BaseTag = (typeof BASE_TAGS)[number];

/** Values accepted by `version.hide`. */
export const HIDE_VALUES = ["patch", "minor"] as const;
export type Hide = (typeof HIDE_VALUES)[number];

/** Variables named formats may consume; they never define new ones. */
export const NAMED_FORMAT_TAGS = [...BASE_TAGS, "version", "code"] as const;

/** A placeholder name is an identifier between braces. */
export const PLACEHOLDER_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** A format name becomes the `format` field of a parsed version. */
export const FORMAT_NAME = /^[A-Za-z][A-Za-z0-9_-]*$/;

/**
 * Separators are literal text between adjacent markers: no letters and no
 * numbers, in any script. `_` is allowed, along with `.`, `-`, `:` and spaces.
 */
export const SEPARATOR = /^[^\p{L}\p{N}]+$/u;
