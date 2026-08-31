import test from "node:test";
import assert from "node:assert/strict";
import { parseArchitecture, validateArchitecture } from "../archify.js";

test("parseArchitecture parses valid architecture", () => {
  const parsed = parseArchitecture(
    JSON.stringify({
      name: "Sample",
      components: [{ id: "a" }, { id: "b" }],
      connections: [{ from: "a", to: "b" }]
    })
  );

  assert.equal(parsed.name, "Sample");
  assert.equal(parsed.components.length, 2);
});

test("validateArchitecture rejects duplicate component ids", () => {
  assert.throws(
    () =>
      validateArchitecture({
        components: [{ id: "a" }, { id: "a" }],
        connections: []
      }),
    /Duplicate component id/
  );
});

test("validateArchitecture rejects unknown component references", () => {
  assert.throws(
    () =>
      validateArchitecture({
        components: [{ id: "a" }],
        connections: [{ from: "a", to: "missing" }]
      }),
    /unknown component/
  );
});
