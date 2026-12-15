/** The message shared by the throwing and non-throwing read APIs. */
export function unreadableVersionMessage(input: string): string {
    return `Cannot read version '${input}' with the current configuration`;
}
