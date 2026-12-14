// Generated automatically by nearley, version 2.20.1
// http://github.com/Hardmath123/nearley
// Bypasses TS6133. Allow declared but unused functions.
// @ts-ignore
function id(d: any[]): any { return d[0]; }
declare var targetingMode: any;
declare var simpleAction: any;
declare var wrap: any;
declare var pairedDelimiter: any;
declare var vscodeCommand: any;
declare var simpleModifier: any;
declare var headTail: any;
declare var every: any;
declare var nextPrev: any;
declare var ordinal: any;
declare var simpleScopeTypeType: any;
declare var simpleSpecialMark: any;
declare var color: any;
declare var shape: any;
declare var combineColorAndShape: any;
declare var direction: any;
declare var digit: any;

import { capture, UNUSED as _, argPositions } from "@cursorless/lib-engine"
import { command } from "../command"
import { keyboardLexer } from "../keyboardLexer";
import { OrdinalScopeModifier, RelativeScopeModifier } from "@cursorless/lib-common";

const { $0, $1, $2 } = argPositions;

interface NearleyToken {
  value: any;
  [key: string]: any;
};

interface NearleyLexer {
  reset: (chunk: any, info: any) => void;
  next: () => NearleyToken | undefined;
  save: () => any;
  formatError: (token: any, message: string) => string;
  has: (tokenType: any) => boolean;
};

interface NearleyRule {
  name: string;
  symbols: NearleySymbol[];
  postprocess?: (d: any[], loc?: number, reject?: {}) => any;
};

type NearleySymbol = string | { literal: any } | { test: (token: any) => boolean };

interface Grammar {
  Lexer: NearleyLexer | undefined;
  ParserRules: NearleyRule[];
  ParserStart: string;
};

const grammar: Grammar = {
  Lexer: keyboardLexer,
  ParserRules: [
    {"name": "main$ebnf$1", "symbols": [(keyboardLexer.has("targetingMode") ? {type: "targetingMode"} : targetingMode)], "postprocess": id},
    {"name": "main$ebnf$1", "symbols": [], "postprocess": () => null},
    {"name": "main", "symbols": ["main$ebnf$1", "decoratedMark"], "postprocess": 
        command(
          "targetDecoratedMark",
          ([targetingMode, decoratedMark]) => ({ decoratedMark, mode: targetingMode ?? "replace" })
        )
        },
    {"name": "main$ebnf$2", "symbols": [(keyboardLexer.has("targetingMode") ? {type: "targetingMode"} : targetingMode)], "postprocess": id},
    {"name": "main$ebnf$2", "symbols": [], "postprocess": () => null},
    {"name": "main", "symbols": ["main$ebnf$2", "mark"], "postprocess": 
        command("targetMark", ([targetingMode, mark]) => ({ mark, mode: targetingMode ?? "replace" }))
        },
    {"name": "main$ebnf$3", "symbols": [(keyboardLexer.has("targetingMode") ? {type: "targetingMode"} : targetingMode)], "postprocess": id},
    {"name": "main$ebnf$3", "symbols": [], "postprocess": () => null},
    {"name": "main", "symbols": ["main$ebnf$3", "modifier"], "postprocess": 
        command(
          "modifyTarget",
          ([targetingMode, modifier]) => ({ modifier, mode: targetingMode ?? "replace" })
        )
        },
    {"name": "main", "symbols": [(keyboardLexer.has("simpleAction") ? {type: "simpleAction"} : simpleAction)], "postprocess": command("performSimpleActionOnTarget", ["actionDescriptor"])},
    {"name": "main", "symbols": [(keyboardLexer.has("wrap") ? {type: "wrap"} : wrap), (keyboardLexer.has("pairedDelimiter") ? {type: "pairedDelimiter"} : pairedDelimiter)], "postprocess": 
        command("performWrapActionOnTarget", ["actionDescriptor", "delimiter"])
        },
    {"name": "main", "symbols": [(keyboardLexer.has("vscodeCommand") ? {type: "vscodeCommand"} : vscodeCommand)], "postprocess": command("vscodeCommand", ["command"])},
    {"name": "modifier", "symbols": [(keyboardLexer.has("simpleModifier") ? {type: "simpleModifier"} : simpleModifier)], "postprocess": capture({ type: $0 })},
    {"name": "modifier", "symbols": [(keyboardLexer.has("headTail") ? {type: "headTail"} : headTail), "modifier"], "postprocess": 
        ([type, modifier]) => ({ type, modifiers: [modifier] })
        },
    {"name": "modifier", "symbols": ["scopeType"], "postprocess": capture({ type: "containingScope", scopeType: $0 })},
    {"name": "modifier", "symbols": [(keyboardLexer.has("every") ? {type: "every"} : every), "scopeType"], "postprocess": capture({ type: "everyScope", scopeType: $1 })},
    {"name": "modifier$ebnf$1", "symbols": ["offset"], "postprocess": id},
    {"name": "modifier$ebnf$1", "symbols": [], "postprocess": () => null},
    {"name": "modifier$ebnf$2", "symbols": ["number"], "postprocess": id},
    {"name": "modifier$ebnf$2", "symbols": [], "postprocess": () => null},
    {"name": "modifier", "symbols": ["modifier$ebnf$1", (keyboardLexer.has("nextPrev") ? {type: "nextPrev"} : nextPrev), "modifier$ebnf$2", "scopeType"], "postprocess": 
        ([offset, _, length, scopeType]): RelativeScopeModifier => ({
          type: "relativeScope",
          offset: offset?.number ?? 1,
          direction: offset?.direction ?? "forward",
          length: length ?? 1,
          scopeType,
        })
        },
    {"name": "modifier$ebnf$3", "symbols": ["offset"], "postprocess": id},
    {"name": "modifier$ebnf$3", "symbols": [], "postprocess": () => null},
    {"name": "modifier$ebnf$4", "symbols": ["number"], "postprocess": id},
    {"name": "modifier$ebnf$4", "symbols": [], "postprocess": () => null},
    {"name": "modifier", "symbols": ["modifier$ebnf$3", (keyboardLexer.has("ordinal") ? {type: "ordinal"} : ordinal), "modifier$ebnf$4", "scopeType"], "postprocess": 
        ([offset, _, length, scopeType]): OrdinalScopeModifier => {
          const number = offset?.number ?? 1;
          const rangeLength = length ?? 1;
          return {
            type: "ordinalScope",
            // Ranges always extend forward from start, so for a backward ordinal
            // the start must account for the requested length: "last two" is -2
            start:
              offset?.direction === "backward"
                ? -(number + rangeLength - 1)
                : number - 1,
            length: rangeLength,
            scopeType,
          };
        }
        },
    {"name": "modifier", "symbols": ["offset", "scopeType"], "postprocess": 
        ([offset, scopeType]): RelativeScopeModifier => ({
          type: "relativeScope",
          offset: 0,
          direction: offset?.direction ?? "forward",
          length: offset?.number ?? 1,
          scopeType,
        })
        },
    {"name": "scopeType", "symbols": [(keyboardLexer.has("simpleScopeTypeType") ? {type: "simpleScopeTypeType"} : simpleScopeTypeType)], "postprocess": capture("type")},
    {"name": "scopeType", "symbols": [(keyboardLexer.has("pairedDelimiter") ? {type: "pairedDelimiter"} : pairedDelimiter)], "postprocess": 
        ([delimiter]) => ({ type: "surroundingPair", delimiter })
        },
    {"name": "mark", "symbols": [(keyboardLexer.has("simpleSpecialMark") ? {type: "simpleSpecialMark"} : simpleSpecialMark)], "postprocess": capture({ type: $0 })},
    {"name": "decoratedMark", "symbols": [(keyboardLexer.has("color") ? {type: "color"} : color)], "postprocess": capture("color")},
    {"name": "decoratedMark", "symbols": [(keyboardLexer.has("shape") ? {type: "shape"} : shape)], "postprocess": capture("shape")},
    {"name": "decoratedMark", "symbols": [(keyboardLexer.has("combineColorAndShape") ? {type: "combineColorAndShape"} : combineColorAndShape), (keyboardLexer.has("color") ? {type: "color"} : color), (keyboardLexer.has("shape") ? {type: "shape"} : shape)], "postprocess": capture(_, "color", "shape")},
    {"name": "decoratedMark", "symbols": [(keyboardLexer.has("combineColorAndShape") ? {type: "combineColorAndShape"} : combineColorAndShape), (keyboardLexer.has("shape") ? {type: "shape"} : shape), (keyboardLexer.has("color") ? {type: "color"} : color)], "postprocess": capture(_, "shape", "color")},
    {"name": "offset$ebnf$1", "symbols": [(keyboardLexer.has("direction") ? {type: "direction"} : direction)], "postprocess": id},
    {"name": "offset$ebnf$1", "symbols": [], "postprocess": () => null},
    {"name": "offset", "symbols": ["offset$ebnf$1", "number"], "postprocess": capture("direction", "number")},
    {"name": "offset$ebnf$2", "symbols": ["number"], "postprocess": id},
    {"name": "offset$ebnf$2", "symbols": [], "postprocess": () => null},
    {"name": "offset", "symbols": ["offset$ebnf$2", (keyboardLexer.has("direction") ? {type: "direction"} : direction)], "postprocess": capture("number", "direction")},
    {"name": "number$ebnf$1", "symbols": [(keyboardLexer.has("digit") ? {type: "digit"} : digit)]},
    {"name": "number$ebnf$1", "symbols": ["number$ebnf$1", (keyboardLexer.has("digit") ? {type: "digit"} : digit)], "postprocess": (d) => d[0].concat([d[1]])},
    {"name": "number", "symbols": ["number$ebnf$1"], "postprocess": 
        ([digits]) =>
          digits.reduce((total: number, digit: number) => total * 10 + digit, 0)
        }
  ],
  ParserStart: "main",
};

export default grammar;
