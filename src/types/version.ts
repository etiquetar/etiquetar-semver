/**
 * Result of reading a version string.
 *
 * `major`, `minor` and `patch` are always present. `format` and `code` are
 * optional: a plain version such as "1.2.3" carries only the three numbers,
 * with no named format and no code. Only a version matched by a named format
 * (for example "1.2.3-alpha.4") gains those two fields.
 */
export interface Version {
    major: number;
    minor: number;
    patch: number;
    /** Key chosen from `version.formats`; absent for plain versions. */
    format?: string;
    /** Sequence number; present only when the matched format uses `{code}`. */
    code?: number;
}
