import { showError } from "@cursorless/lib-common";
import type { IDE } from "@cursorless/lib-common";
import { isCaptureAllowed } from "./captureNames";

// Consume strings and comments without capturing their contents.
// Capture starts with `@` and is followed by words and/or dots.
// Whitespace, quantifiers and comments may separate captures of the same node.
const tokenPattern =
  /"(?:\\[\s\S]|[^"\\])*"|(;[^\r\n]*|[\s?*+]+)|@([\w.]*)|[^"@;\s?*+]+/gu;

// Tree-sitter silently drops any further captures on the same node
const maxCapturesPerNode = 3;

export function validateQueryCaptures(
  ide: IDE,
  file: string,
  rawQuery: string,
): void {
  const matches = rawQuery.matchAll(tokenPattern);

  const errors: string[] = [];

  let capturesOnNode = 0;

  for (const match of matches) {
    const [, separator, captureName] = match;

    if (separator != null) {
      continue;
    }

    if (captureName == null) {
      capturesOnNode = 0;
      continue;
    }

    const lineNumber = match.input.slice(0, match.index).split("\n").length;

    if (++capturesOnNode === maxCapturesPerNode + 1) {
      errors.push(
        `${file}(${lineNumber}) more than ${maxCapturesPerNode} captures on the same node.`,
      );
    }

    if (
      captureName.length > 1 &&
      !captureName.includes(".") &&
      captureName.startsWith("_")
    ) {
      // Allow @_foo dummy captures to use for referring to in query predicates
      continue;
    }

    if (!isCaptureAllowed(captureName)) {
      errors.push(`${file}(${lineNumber}) invalid capture '@${captureName}'.`);
    }
  }

  if (errors.length === 0) {
    return;
  }

  const message = errors.join("\n");

  void showError(
    ide.messages,
    "validateQueryCaptures.invalidCaptureName",
    message,
  );

  if (ide.runMode === "test") {
    throw new Error(message);
  }
}
