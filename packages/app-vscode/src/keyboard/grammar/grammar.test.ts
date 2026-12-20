import assert from "node:assert/strict";
import nearley from "nearley";
import type { KeyboardCommandHandler } from "../KeyboardCommandHandler";
import type { KeyboardCommand } from "../KeyboardCommandTypeHelpers";
import type { KeyDescriptor } from "../TokenTypeHelpers";
import grammar from "./generated/grammar";
import { stringifyTokens } from "./stringifyTokens";

interface TestCase {
  tokens: KeyDescriptor[];
  expected: KeyboardCommand<keyof KeyboardCommandHandler>;
}

const testCases: TestCase[] = [
  {
    tokens: [
      { type: "digit", value: 3 },
      { type: "ordinal", value: "ordinal" },
      { type: "simpleScopeTypeType", value: "namedFunction" },
    ],
    expected: {
      arg: {
        modifier: {
          type: "ordinalScope",
          start: 2,
          length: 1,
          scopeType: {
            type: "namedFunction",
          },
        },
        mode: "replace",
      },
      type: "modifyTarget",
    },
  },
  {
    tokens: [
      { type: "digit", value: 2 },
      { type: "direction", value: "backward" },
      { type: "ordinal", value: "ordinal" },
      { type: "digit", value: 3 },
      { type: "simpleScopeTypeType", value: "namedFunction" },
    ],
    expected: {
      arg: {
        modifier: {
          type: "ordinalScope",
          start: -4,
          length: 3,
          scopeType: {
            type: "namedFunction",
          },
        },
        mode: "replace",
      },
      type: "modifyTarget",
    },
  },
  {
    tokens: [
      { type: "direction", value: "backward" },
      { type: "ordinal", value: "ordinal" },
      { type: "digit", value: 2 },
      { type: "simpleScopeTypeType", value: "namedFunction" },
    ],
    expected: {
      arg: {
        modifier: {
          type: "ordinalScope",
          start: -2,
          length: 2,
          scopeType: {
            type: "namedFunction",
          },
        },
        mode: "replace",
      },
      type: "modifyTarget",
    },
  },
  {
    tokens: [{ type: "shape", value: "fox" }],
    expected: {
      arg: {
        decoratedMark: {
          shape: "fox",
        },
        mode: "replace",
      },
      type: "targetDecoratedMark",
    },
  },
  {
    tokens: [{ type: "color", value: "green" }],
    expected: {
      arg: {
        decoratedMark: {
          color: "green",
        },
        mode: "replace",
      },
      type: "targetDecoratedMark",
    },
  },
  {
    tokens: [
      { type: "combineColorAndShape", value: "combineColorAndShape" },
      { type: "color", value: "green" },
      { type: "shape", value: "fox" },
    ],
    expected: {
      arg: {
        decoratedMark: {
          color: "green",
          shape: "fox",
        },
        mode: "replace",
      },
      type: "targetDecoratedMark",
    },
  },
  {
    tokens: [
      { type: "combineColorAndShape", value: "combineColorAndShape" },
      { type: "shape", value: "fox" },
      { type: "color", value: "green" },
    ],
    expected: {
      arg: {
        decoratedMark: {
          color: "green",
          shape: "fox",
        },
        mode: "replace",
      },
      type: "targetDecoratedMark",
    },
  },
  {
    tokens: [
      { type: "targetingMode", value: "makeRange" },
      { type: "color", value: "green" },
    ],
    expected: {
      arg: {
        decoratedMark: {
          color: "green",
        },
        mode: "makeRange",
      },
      type: "targetDecoratedMark",
    },
  },
  {
    tokens: [
      { type: "digit", value: 1 },
      { type: "digit", value: 2 },
      { type: "nextPrev", value: "nextPrev" },
      { type: "simpleScopeTypeType", value: "namedFunction" },
    ],
    expected: {
      arg: {
        modifier: {
          type: "relativeScope",
          length: 1,
          offset: 12,
          direction: "forward",
          scopeType: {
            type: "namedFunction",
          },
        },
        mode: "replace",
      },
      type: "modifyTarget",
    },
  },
  {
    tokens: [
      { type: "direction", value: "backward" },
      { type: "nextPrev", value: "nextPrev" },
      { type: "simpleScopeTypeType", value: "namedFunction" },
    ],
    expected: {
      arg: {
        modifier: {
          type: "relativeScope",
          length: 1,
          offset: 1,
          direction: "backward",
          scopeType: {
            type: "namedFunction",
          },
        },
        mode: "replace",
      },
      type: "modifyTarget",
    },
  },
  {
    tokens: [{ type: "simpleModifier", value: "excludeInterior" }],
    expected: {
      arg: {
        modifier: {
          type: "excludeInterior",
        },
        mode: "replace",
      },
      type: "modifyTarget",
    },
  },
  {
    tokens: [
      { type: "headTail", value: "extendThroughStartOf" },
      { type: "simpleModifier", value: "excludeInterior" },
    ],
    expected: {
      arg: {
        modifier: {
          type: "extendThroughStartOf",
          modifiers: [
            {
              type: "excludeInterior",
            },
          ],
        },
        mode: "replace",
      },
      type: "modifyTarget",
    },
  },
  {
    tokens: [
      {
        type: "wrap",
        value: { actionId: "rewrap", exitCursorlessMode: false },
      },
      { type: "pairedDelimiter", value: "parentheses" },
    ],
    expected: {
      arg: {
        actionDescriptor: { actionId: "rewrap", exitCursorlessMode: false },
        delimiter: "parentheses",
      },
      type: "performWrapActionOnTarget",
    },
  },
  {
    tokens: [
      {
        type: "vscodeCommand",
        value: "workbench.action.editor.changeLanguageMode",
      },
    ],
    expected: {
      arg: {
        command: "workbench.action.editor.changeLanguageMode",
      },
      type: "vscodeCommand",
    },
  },
];

suite("keyboard grammar", () => {
  let parser: nearley.Parser;

  setup(() => {
    parser = new nearley.Parser(nearley.Grammar.fromCompiled(grammar));
  });

  for (const { tokens, expected } of testCases) {
    test(`should parse \`${stringifyTokens(tokens)}\``, () => {
      parser.feed(tokens);

      assert.equal(parser.results.length, 1);
      assert.deepEqual(parser.results[0], expected);
    });
  }
});
