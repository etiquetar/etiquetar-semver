import { describe, expect, it } from "vitest";
import { parseConfig } from "../config/index.js";
import { createVersion } from "./createVersion.js";

const alpha = {
    format: "{major}.{minor}.{patch}",
    formats: { alpha: "{version}-alpha.{code}" },
};
const release = {
    format: "{major}.{minor}",
    formats: { stable: "v{version}" },
};

describe("createVersion", () => {
    it("binds helpers to one config without global state", () => {
        const a = createVersion(parseConfig(alpha));
        const b = createVersion(parseConfig(release));

        expect(a.nextVersion("1.2.3", { format: "alpha" })).toBe("1.2.3-alpha.1");
        expect(b.nextVersion("1.2", { format: "stable" })).toBe("v1.2");
        expect(a.formatNames()).toEqual(["alpha"]);
        expect(b.formatNames()).toEqual(["stable"]);
        const parsed = a.readVersion("1.2.3-alpha.4");
        expect(parsed).toEqual({
            major: 1,
            minor: 2,
            patch: 3,
            format: "alpha",
            code: 4,
        });
        expect(a.formatVersion(parsed)).toBe("1.2.3");
        expect(a.formatNamedVersion(parsed, "alpha")).toBe("1.2.3-alpha.4");
        expect(a.retagVersion(parsed, "alpha")).toMatchObject({ code: 5 });
        expect(a.renderVersion(parsed)).toBe("1.2.3-alpha.4");
        expect(a.tryReadVersion("1.2.3")).toEqual({
            ok: true,
            version: { major: 1, minor: 2, patch: 3 },
        });
    });

    it("allows hide overrides per call", () => {
        const a = createVersion(parseConfig(alpha));
        expect(a.nextVersion("1.2.3", { bump: "major" }, { hide: "patch" })).toBe("2.0");
    });
});
