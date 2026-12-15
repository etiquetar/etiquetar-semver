import { describe, expect, it } from "vitest";
import { templateMatcher } from "./templateMatcher.js";

describe("templateMatcher", () => {
    it("rejects malformed templates and unknown tags", () => {
        expect(() => templateMatcher("{major")).toThrow(/invalid version template/);
        expect(() => templateMatcher("{version}")).toThrow(/unknown tag '\{version\}'/);
    });

    it("matches repeated codes only when they agree", () => {
        const regex = templateMatcher("{major}.{code}+{code}");

        expect(regex.test("1.4+4")).toBe(true);
        expect(regex.test("1.4+5")).toBe(false);
    });
});
