/** A named format is not defined in the active configuration. */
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
