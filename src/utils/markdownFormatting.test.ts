import { describe, expect, it } from "vitest";
import { insertTemplate, prefixSelectedLines, wrapSelection } from "./markdownFormatting";

describe("Markdown formatting helpers", () => {
  it("wraps selected text and keeps the selection inside markers", () => {
    expect(wrapSelection("hello world", 6, 11, "**", "**")).toEqual({ start: 6, end: 11, text: "**world**", selectionStart: 8, selectionEnd: 13 });
  });

  it("prefixes selected lines and inserts templates at the cursor", () => {
    expect(prefixSelectedLines("one\ntwo", 0, 7, "- ").text).toBe("- one\n- two");
    expect(insertTemplate(2, 2, "table", 1, 2)).toEqual({ start: 2, end: 2, text: "table", selectionStart: 3, selectionEnd: 5 });
  });
});
