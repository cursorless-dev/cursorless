import type { IDE, PairedDelimiterReference } from "@cursorless/lib-common";
import { FlashStyle, pairedDelimiterReferences } from "@cursorless/lib-common";
import type { RangeUpdater } from "../core/updateSelections/RangeUpdater";
import { performEditsAndUpdateSelections } from "../core/updateSelections/updateSelections";
import { getContainingSurroundingPairIfNoBoundaryStage } from "../processTargets/modifiers/BoundaryStage";
import type { ModifierStageFactory } from "../processTargets/ModifierStageFactory";
import type { Target } from "../typings/target.types";
import {
  createThatMark,
  flashTargets,
  runOnTargetsForEachEditor,
} from "../util/targetUtils";
import type { ActionReturnValue } from "./actions.types";

/**
 * Returns the new opening delimiter text. If the existing opening delimiter is
 * a quote with a string prefix that the language defines for that quote (eg
 * Python's `f'`, `r"`, `rb'`), and the new delimiter is a quote, we keep the
 * prefix so that eg `f'air'` becomes `f"air"` rather than losing the prefix.
 *
 * @param existingText The existing opening delimiter text, eg `f'`
 * @param newText The new opening delimiter text, eg `"`
 * @param languageId The language id of the editor containing the delimiter
 */
export function getOpeningText(
  existingText: string,
  newText: string,
  languageId: string,
): string {
  const newIsQuote = /^["'`]$/u.test(newText);
  const match = /^([a-zA-Z]+)(["'])$/u.exec(existingText);

  if (!newIsQuote || match == null) {
    return newText;
  }

  const [, prefix, quote] = match;
  const stringPrefixes = getStringPrefixes(quote, languageId);

  return stringPrefixes.includes(prefix.toLowerCase())
    ? prefix + newText
    : newText;
}

function getStringPrefixes(
  quote: string,
  languageId: string,
): readonly string[] {
  const reference: PairedDelimiterReference =
    quote === '"'
      ? pairedDelimiterReferences.doubleQuotes
      : pairedDelimiterReferences.singleQuotes;

  return reference.languageOverrides?.[languageId]?.stringPrefixes ?? [];
}

export class Rewrap {
  getFinalStages = () => [
    getContainingSurroundingPairIfNoBoundaryStage(this.modifierStageFactory),
  ];

  constructor(
    private ide: IDE,
    private rangeUpdater: RangeUpdater,
    private modifierStageFactory: ModifierStageFactory,
  ) {
    this.run = this.run.bind(this);
  }

  async run(
    targets: Target[],
    left: string,
    right: string,
  ): Promise<ActionReturnValue> {
    const boundaryTargets = targets.flatMap((target) => {
      const boundary = target.getBoundary()!;

      if (boundary.length !== 2) {
        throw new Error("Target must have an opening and closing delimiter");
      }

      return boundary;
    });

    await flashTargets(
      this.ide,
      boundaryTargets,
      FlashStyle.pendingModification0,
    );

    const results = await runOnTargetsForEachEditor(
      boundaryTargets,
      async (editor, boundaryTargets) => {
        const edits = boundaryTargets.map((target, i) => ({
          editor,
          range: target.contentRange,
          text:
            i % 2 === 0
              ? getOpeningText(
                  target.contentText,
                  left,
                  editor.document.languageId,
                )
              : right,
        }));

        const {
          sourceRanges: updatedSourceRanges,
          thatRanges: updatedThatRanges,
        } = await performEditsAndUpdateSelections({
          rangeUpdater: this.rangeUpdater,
          editor: this.ide.getEditableTextEditor(editor),
          edits,
          selections: {
            sourceRanges: targets.map(
              (target) => target.thatTarget.contentRange,
            ),
            thatRanges: targets.map((target) => target.contentRange),
          },
        });

        return {
          sourceMark: createThatMark(targets, updatedSourceRanges),
          thatMark: createThatMark(targets, updatedThatRanges),
        };
      },
    );

    return {
      sourceSelections: results.flatMap(({ sourceMark }) => sourceMark),
      thatSelections: results.flatMap(({ thatMark }) => thatMark),
    };
  }
}
