import { beforeEach, describe, expect, it } from "vitest";
import { getHide, resetConfig } from "../index.js";
import { CONFIG_LOADERS } from "./configLoaders.js";

describe("CONFIG_LOADERS", () => {
    beforeEach(() => resetConfig());

    it("parses by extension and makes the result active", () => {
        expect(CONFIG_LOADERS[".json"]('{"version":{"hide":"minor"}}').hide).toBe("minor");
        expect(getHide()).toBe("minor");
        expect(CONFIG_LOADERS[".yml"]("version:\n    hide: patch\n").hide).toBe("patch");
    });

    it("keeps named formats after a round trip", () => {
        const config = CONFIG_LOADERS[".json"](
            '{"version":{"formats":{"alpha":"{version}-alpha.{code}"}}}',
        );
        expect(config.formats).toEqual({ alpha: "{version}-alpha.{code}" });
    });
});
