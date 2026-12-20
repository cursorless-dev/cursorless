import assert from "node:assert/strict";
import { getPairedOpeningDelimiterWithPrefix } from "@cursorless/lib-common";

suite("getPairedOpeningDelimiterWithPrefix", () => {
  test("keeps string prefix when rewrapping with a quote in Python", () => {
    assert.equal(
      getPairedOpeningDelimiterWithPrefix("python", "f'", '"'),
      'f"',
    );
    assert.equal(
      getPairedOpeningDelimiterWithPrefix("python", "rb'", '"'),
      'rb"',
    );
    assert.equal(
      getPairedOpeningDelimiterWithPrefix("python", "F'", '"'),
      'F"',
    );
  });

  test("keeps Python template string prefixes and their casing", () => {
    for (const prefix of ["t", "T", "tr", "Tr", "rt", "rT"]) {
      assert.equal(
        getPairedOpeningDelimiterWithPrefix("python", `${prefix}'`, '"'),
        `${prefix}"`,
      );
    }
  });

  test("keeps Python string prefixes when rewrapping between single and triple quotes", () => {
    assert.equal(
      getPairedOpeningDelimiterWithPrefix("python", 'f"""', "'"),
      "f'",
    );
    assert.equal(
      getPairedOpeningDelimiterWithPrefix("python", 'rf"', "'''"),
      "rf'''",
    );
    assert.equal(
      getPairedOpeningDelimiterWithPrefix("python", "b'''", '"""'),
      'b"""',
    );
  });

  test("does not keep a prefix that Python does not define", () => {
    assert.equal(getPairedOpeningDelimiterWithPrefix("python", "x'", '"'), '"');
  });

  test("does not keep prefix in languages without string prefixes", () => {
    assert.equal(
      getPairedOpeningDelimiterWithPrefix("javascript", "f'", '"'),
      '"',
    );
  });

  test("does not add prefix to unprefixed delimiters", () => {
    assert.equal(getPairedOpeningDelimiterWithPrefix("python", '"', "{"), "{");
    assert.equal(getPairedOpeningDelimiterWithPrefix("python", "(", "["), "[");
    assert.equal(getPairedOpeningDelimiterWithPrefix("python", "'", '"'), '"');
  });

  test("does not keep prefix when the new delimiter is not a quote", () => {
    assert.equal(getPairedOpeningDelimiterWithPrefix("python", "f'", "{"), "{");
  });

  test("does not keep Python string prefixes when rewrapping with backticks", () => {
    assert.equal(getPairedOpeningDelimiterWithPrefix("python", "f'", "`"), "`");
  });
});
