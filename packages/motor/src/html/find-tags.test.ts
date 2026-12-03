import { describe, expect, it } from "vitest";

import { findTags, MAXIMUM_TAGS } from "./find-tags";

describe("findTags", () => {
  it("reads every kind of attribute, with lowercase names", () => {
    const [tag] = findTags(
      `<SCRIPT Src="/app.js" type='module' data-x=1 async integrity="sha384-abc"></script>`,
      "script",
    );

    expect(Object.fromEntries(tag ?? [])).toEqual({
      src: "/app.js",
      type: "module",
      "data-x": "1",
      async: "",
      integrity: "sha384-abc",
    });
  });

  it("keeps the first value when an attribute repeats and ignores other tags", () => {
    const tags = findTags('<link href="/a.css" href="/b.css"><script src="/x.js">', "link");

    expect(tags.map((tag) => tag.get("href"))).toEqual(["/a.css"]);
  });

  it("stops at the limit of tags read", () => {
    expect(findTags("<a href=/>".repeat(MAXIMUM_TAGS + 10), "a")).toHaveLength(MAXIMUM_TAGS);
  });

  it("reads a huge page full of broken tags quickly", () => {
    const hostile = `<script ${"a=".repeat(100_000)}`.repeat(5);
    const started = performance.now();

    findTags(hostile, "script");

    expect(performance.now() - started).toBeLessThan(1_000);
  });
});
