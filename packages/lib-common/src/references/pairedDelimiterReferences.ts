import type { SpeakableSurroundingPairName } from "../types/SpokenFormType";
import type { SpokenFormReference } from "./ReferenceEntry";

export type IndividualDelimiterText = string | string[];

export interface PairedDelimiterLanguageOverride {
  matchingDelimiters?: readonly [
    IndividualDelimiterText,
    IndividualDelimiterText,
  ];
  isSingleLine?: boolean;
}

export interface PairedDelimiterReference extends SpokenFormReference {
  name: string;
  defaultSpokenForm: string;
  index: number | null;

  /** Whether both delimiters must occur on the same line. */
  isSingleLine: boolean;

  /** The canonical delimiters used when inserting a surrounding pair. */
  delimiters: readonly [string, string] | null;

  /**
   * The delimiters recognized when finding a surrounding pair. A non-null
   * value indicates that the pair is selectable. Empty arrays indicate that
   * matching is provided by language overrides or complex-pair expansion.
   */
  matchingDelimiters:
    | readonly [IndividualDelimiterText, IndividualDelimiterText]
    | null;

  /** Language-specific overrides for matching behavior. */
  languageOverrides?: Readonly<Record<string, PairedDelimiterLanguageOverride>>;
}

interface OpeningDelimiterPatterns {
  /** Regular expression to test if the new opening delimiter qualifies for prefix preservation. */
  newTest: RegExp;

  /** Regular expression to extract the prefix from the existing opening delimiter. */
  existingExtract: RegExp;
}

export const pairedDelimiterReferences = {
  doubleQuotes: {
    name: "double quotes",
    defaultSpokenForm: "quad",
    index: 0,
    isSingleLine: true,
    delimiters: ['"', '"'],
    matchingDelimiters: ['"', '"'],
    languageOverrides: {
      lua: {
        // FIXME: Add special double square brackets
        // see https://github.com/cursorless-dev/cursorless/pull/2012#issuecomment-1808214409
        // see also https://github.com/cursorless-dev/cursorless/issues/1812#issuecomment-1691493746
        matchingDelimiters: [
          ['"', "[["],
          ['"', "]]"],
        ],
        isSingleLine: false,
      },
      ruby: {
        isSingleLine: false,
      },
      clojure: {
        isSingleLine: false,
      },
      csharp: {
        matchingDelimiters: [
          ['@"', '"'],
          ['"', '"'],
        ],
        isSingleLine: false,
      },
    },
  },
  singleQuotes: {
    name: "single quotes",
    defaultSpokenForm: "twin",
    index: 1,
    isSingleLine: true,
    delimiters: ["'", "'"],
    matchingDelimiters: ["'", "'"],
    languageOverrides: {
      nix: {
        matchingDelimiters: ["''", "''"],
        isSingleLine: false,
      },
    },
  },
  backtickQuotes: {
    name: "backtick quotes",
    defaultSpokenForm: "skis",
    index: 2,
    isSingleLine: false,
    delimiters: ["`", "`"],
    matchingDelimiters: ["`", "`"],
  },
  parentheses: {
    name: "parentheses",
    defaultSpokenForm: "round",
    index: 3,
    isSingleLine: false,
    delimiters: ["(", ")"],
    matchingDelimiters: [["(", "$("], ")"],
  },
  curlyBrackets: {
    name: "curly brackets",
    defaultSpokenForm: "curly",
    index: 4,
    isSingleLine: false,
    delimiters: ["{", "}"],
    matchingDelimiters: [["{", "${"], "}"],
  },
  squareBrackets: {
    name: "square brackets",
    defaultSpokenForm: "box",
    index: 5,
    isSingleLine: false,
    delimiters: ["[", "]"],
    matchingDelimiters: ["[", "]"],
  },
  angleBrackets: {
    name: "angle brackets",
    defaultSpokenForm: "diamond",
    index: 6,
    isSingleLine: false,
    delimiters: ["<", ">"],
    matchingDelimiters: [
      ["</", "<"],
      [">", "/>"],
    ],
  },
  escapedDoubleQuotes: {
    name: "escaped double quotes",
    defaultSpokenForm: "escaped quad",
    index: 7,
    isSingleLine: true,
    delimiters: [String.raw`\"`, String.raw`\"`],
    matchingDelimiters: [String.raw`\"`, String.raw`\"`],
  },
  escapedSingleQuotes: {
    name: "escaped single quotes",
    defaultSpokenForm: "escaped twin",
    index: 8,
    isSingleLine: true,
    delimiters: [String.raw`\'`, String.raw`\'`],
    matchingDelimiters: [String.raw`\'`, String.raw`\'`],
  },
  escapedParentheses: {
    name: "escaped parentheses",
    defaultSpokenForm: "escaped round",
    index: 9,
    isSingleLine: false,
    delimiters: [String.raw`\(`, String.raw`\)`],
    matchingDelimiters: [String.raw`\(`, String.raw`\)`],
  },
  whitespace: {
    name: "space",
    defaultSpokenForm: "void",
    index: 10,
    isSingleLine: false,
    delimiters: [" ", " "],
    matchingDelimiters: null,
  },
  any: {
    name: "any",
    defaultSpokenForm: "pair",
    index: 11,
    isSingleLine: false,
    delimiters: null,
    matchingDelimiters: [[], []],
  },
  escapedSquareBrackets: {
    name: "escaped square brackets",
    defaultSpokenForm: "escaped box",
    index: null,
    isSingleLine: false,
    delimiters: [String.raw`\[`, String.raw`\]`],
    matchingDelimiters: [String.raw`\[`, String.raw`\]`],
  },
  tripleDoubleQuotes: {
    name: "triple double quotes",
    defaultSpokenForm: "triple quad",
    visibility: "private",
    index: null,
    isSingleLine: false,
    delimiters: ['"""', '"""'],
    matchingDelimiters: [[], []],
    languageOverrides: {
      python: {
        matchingDelimiters: ['"""', '"""'],
      },
      ruby: {
        matchingDelimiters: ["%Q(", ")"],
      },
    },
  },
  tripleSingleQuotes: {
    name: "triple single quotes",
    defaultSpokenForm: "triple twin",
    visibility: "private",
    index: null,
    isSingleLine: false,
    delimiters: ["'''", "'''"],
    matchingDelimiters: [[], []],
    languageOverrides: {
      python: {
        matchingDelimiters: ["'''", "'''"],
      },
    },
  },
  tripleBacktickQuotes: {
    name: "triple backtick quotes",
    defaultSpokenForm: "triple skis",
    visibility: "private",
    index: null,
    isSingleLine: false,
    delimiters: ["```", "```"],
    matchingDelimiters: [[], []],
    languageOverrides: {
      markdown: {
        matchingDelimiters: ["```", "```"],
      },
    },
  },
  string: {
    name: "string",
    defaultSpokenForm: "string",
    index: null,
    isSingleLine: false,
    delimiters: null,
    matchingDelimiters: [[], []],
  },
  collectionBoundary: {
    name: "collection boundary",
    defaultSpokenForm: "collection boundary",
    visibility: "private",
    index: null,
    isSingleLine: false,
    delimiters: null,
    matchingDelimiters: [[], []],
  },
} satisfies Record<SpeakableSurroundingPairName, PairedDelimiterReference>;

const openingDelimiterPatternDefinition: Record<
  string,
  OpeningDelimiterPatterns
> = {
  python: {
    newTest: /^(?:["']|"""|''')$/u,
    existingExtract: /^([bfrtu]|rb|br|fr|rf|tr|rt)["']/iu,
  },
};

/**
 * Returns the replacement opening delimiter, carrying over the string prefix
 * when both delimiters match the language's rules for preserving prefixes.
 * Otherwise, returns the replacement delimiter as given.
 *
 * @param languageId The language ID of the document containing the delimiter.
 * @param existingOpeningDelimiter The original opening delimiter, including any prefix.
 * @param newOpeningDelimiter The replacement opening delimiter before prefix preservation.
 *
 * @example
 * Changing a Python f-string from single to double quotes preserves the `f`.
 * ```ts
 * getPairedOpeningDelimiterWithPrefix("python", "f'", '"'); // Returns `f"`
 * ```
 */
export function getPairedOpeningDelimiterWithPrefix(
  languageId: string,
  existingOpeningDelimiter: string,
  newOpeningDelimiter: string,
): string {
  const patterns = openingDelimiterPatternDefinition[languageId];

  // If there are no patterns defined for this language, just return the new opening delimiter.
  if (patterns == null) {
    return newOpeningDelimiter;
  }

  // The new opening delimiter do not qualify for preserving prefixes.
  if (!patterns.newTest.test(newOpeningDelimiter)) {
    return newOpeningDelimiter;
  }

  const prefix = patterns.existingExtract.exec(existingOpeningDelimiter)?.[1];

  // No prefix available for existing text, so we can't preserve it
  if (prefix == null) {
    return newOpeningDelimiter;
  }

  return prefix + newOpeningDelimiter;
}
