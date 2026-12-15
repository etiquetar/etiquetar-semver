import { unreadableVersionMessage } from "./versionErrorMessage.js";

/** An external string could not be read as a version with the given config. */
export class UnreadableVersionError extends Error {
    override readonly name = "UnreadableVersionError";

    constructor(public readonly input: string) {
        super(unreadableVersionMessage(input));
    }
}
