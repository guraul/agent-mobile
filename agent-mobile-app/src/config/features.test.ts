import { describe, expect, it } from "vitest";
import { parseKbReadFlag } from "./features";

describe("parseKbReadFlag", () => {
  it("只有字符串 true 才开启", () => {
    expect(parseKbReadFlag("true")).toBe(true);
  });

  it("未设置 / 空串 / 其它写法都视为关闭", () => {
    for (const raw of [undefined, "", "false", "1", "TRUE", "True", "yes", " true"]) {
      expect(parseKbReadFlag(raw)).toBe(false);
    }
  });
});
