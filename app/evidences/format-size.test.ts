import { expect, test } from "vitest";

import { formatSize } from "./format-size";

test.each([
  [0, "0 bytes"],
  [1023, "1023 bytes"],
  [1024, "1 KB"],
  [1_572_864, "1,5 MB"],
])("descreve %i bytes como %s", (bytes, expected) => {
  expect(formatSize(bytes)).toBe(expected);
});
