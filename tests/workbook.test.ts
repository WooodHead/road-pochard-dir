import assert from "node:assert/strict";
import test from "node:test";
import { unzipSync } from "fflate";
import { buildFeedbackWorkbook } from "../src/lib/workbook";

test("sample and pro workbooks produce valid 5-sheet xlsx archives", () => {
  for (const sampleOnly of [true, false]) {
    const bytes = buildFeedbackWorkbook({
      sampleOnly,
      voters: 350,
      seats: 7,
      portals: 2,
      cycle: "annual",
    });
    assert.ok(bytes.byteLength > 5000, `Workbook too small: ${bytes.byteLength}`);
    const zip = unzipSync(bytes);
    const names = Object.keys(zip);
    assert.ok(names.includes("xl/workbook.xml"));
    for (let i = 1; i <= 5; i++) {
      assert.ok(names.includes(`xl/worksheets/sheet${i}.xml`), `Missing sheet${i}.xml`);
    }
    const calcXml = new TextDecoder().decode(zip["xl/worksheets/sheet2.xml"]);
    assert.ok(calcXml.includes("350"), "Expected voters=350 in Calculator sheet");
    assert.ok(calcXml.includes("annual"), "Expected annual cycle in Calculator sheet");
  }
});
