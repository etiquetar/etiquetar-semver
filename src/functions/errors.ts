/** An external string could not be read as a version with the given config. */
export class UnreadableVersionError extends Error {
    override readonly name = "UnreadableVersionError";

    constructor(
        public readonly input: string,
        public readonly templates: readonly string[] = [],
    ) {
        super(`Cannot read version '${input}' with the current configuration`);
    }
}

/** A named format is not defined in the given configuration. */
export class UnknownFormatError extends Error {
    override readonly name = "UnknownFormatError";

    constructor(
        public readonly format: string,
        public readonly available: readonly string[],
    ) {
        const names = available.length > 0 ? available.join(", ") : "(none)";
        super(`unknown format '${format}'; available formats are ${names}`);
    }
}
