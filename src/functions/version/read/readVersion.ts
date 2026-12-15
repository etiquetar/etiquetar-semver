import type { VersionConfig } from "../../../types/config/index.js";
import type { Version } from "../../../types/version.js";
import { UnreadableVersionError } from "../errors/index.js";
import { tryReadVersion } from "./tryReadVersion.js";

/**
 * Read a version string with the active configuration (or the built-in
 * default). Hidden minor/patch may be absent and become 0; named formats add
 * `format` and, when the template uses `{code}`, its code.
 */
export function readVersion(input: string, config?: VersionConfig): Version {
    const result = tryReadVersion(input, config);
    if (!result.ok) {
        throw new UnreadableVersionError(input);
    }
    return result.version;
}
