import { pull } from "lodash-es";
import type {
  Disposable,
  Edit,
  IDE,
  TextDocument,
  TextDocumentChangeEvent,
  TextDocumentContentChangeEvent,
} from "@cursorless/lib-common";
import type {
  ExtendedTextDocumentChangeEvent,
  FullRangeInfo,
} from "../../typings/updateSelections";
import { getDefault } from "../../util/map";
import { updateRangeInfos } from "./updateRangeInfos";

/**
 * This component can be used to register a list of ranges to keep up to date
 * as the document changes
 */
export class RangeUpdater {
  private rangeInfoLists: Map<string, FullRangeInfo[][]> = new Map();
  private replaceEditLists: Map<string, Edit[][]> = new Map();
  private disposables: Disposable[] = [];

  constructor(private ide: IDE) {
    this.listenForDocumentChanges();
  }

  /**
   * Registers a list of range infos to be kept up to date.  It is ok to
   * add to this list after registering it; any items in the list at the time of
   * a document change will be kept up to date.  Please be sure to call the
   * returned deregister function when you no longer need the ranges
   * updated.
   * @param document The document containing the ranges
   * @param rangeInfoList The ranges to keep up to date; it is ok to add to this list after the fact
   * @returns A function that can be used to deregister the list
   */
  registerRangeInfoList(
    document: TextDocument,
    rangeInfoList: FullRangeInfo[],
  ): () => void {
    const key = document.uri.toString();
    const documentRangeInfoLists = getDefault(
      this.rangeInfoLists,
      key,
      () => [],
    );

    documentRangeInfoLists.push(rangeInfoList);

    return () => {
      pull(documentRangeInfoLists, rangeInfoList);
      // If there are no more lists for this document, remove the entry from the map to avoid memory leaks
      // Note that we check that the value in the map is the same array that we modified before deleting.
      if (
        documentRangeInfoLists.length === 0 &&
        this.rangeInfoLists.get(key) === documentRangeInfoLists
      ) {
        this.rangeInfoLists.delete(key);
      }
    };
  }

  /**
   * Registers a list of edits to treat as replace edits. These edits are
   * insertions that will not shift an empty selection to the right. Call this
   * function before applying your edits to the document
   *
   * Each registered edit is matched to at most one change per document change
   * event, so if you make two edits at the same location with the same text, you
   * can mark only one of them as a replace edit.
   *
   * It is ok to add to this list after registering it; any items in the list
   * at the time of a document change will be treated as replace edits.  Please
   * be sure to call the returned deregister function after you have waited for
   * your edits to be applied.
   * @param document The document containing the ranges
   * @param replaceEditList A list of edits to treat as replace edits; it is ok to add to this list after the fact
   * @returns A function that can be used to deregister the list
   */
  registerReplaceEditList(
    document: TextDocument,
    replaceEditList: Edit[],
  ): () => void {
    const key = document.uri.toString();
    const documentReplaceEditLists = getDefault(
      this.replaceEditLists,
      key,
      () => [],
    );

    documentReplaceEditLists.push(replaceEditList);

    return () => {
      pull(documentReplaceEditLists, replaceEditList);
      if (
        documentReplaceEditLists.length === 0 &&
        this.replaceEditLists.get(key) === documentReplaceEditLists
      ) {
        this.replaceEditLists.delete(key);
      }
    };
  }

  private *documentRangeInfoGenerator(document: TextDocument) {
    const documentRangeInfoLists =
      this.rangeInfoLists.get(document.uri.toString()) ?? [];

    for (const rangeInfoLists of documentRangeInfoLists) {
      for (const rangeInfo of rangeInfoLists) {
        yield rangeInfo;
      }
    }
  }

  private listenForDocumentChanges() {
    this.disposables.push(
      this.ide.onDidChangeTextDocument((event: TextDocumentChangeEvent) => {
        const unmatchedReplaceEdits = (
          this.replaceEditLists.get(event.document.uri.toString()) ?? []
        ).flat();

        const extendedEvent: ExtendedTextDocumentChangeEvent = {
          ...event,
          contentChanges: event.contentChanges.map((change) =>
            takeReplaceEdit(unmatchedReplaceEdits, change)
              ? {
                  ...change,
                  isReplace: true,
                }
              : change,
          ),
        };

        updateRangeInfos(
          extendedEvent,
          this.documentRangeInfoGenerator(event.document),
        );
      }),

      this.ide.onDidCloseTextDocument((document) => {
        const key = document.uri.toString();
        this.rangeInfoLists.delete(key);
        this.replaceEditLists.delete(key);
      }),
    );
  }

  dispose() {
    for (const disposable of this.disposables) {
      disposable.dispose();
    }
  }
}

/**
 * Removes the first replace edit that matches the change, so that it can't also
 * match another change with the same range and text.
 * @returns Whether a matching replace edit was found
 */
function takeReplaceEdit(
  replaceEdits: Edit[],
  change: TextDocumentContentChangeEvent,
): boolean {
  const index = replaceEdits.findIndex(
    ({ range, text }) =>
      range.isRangeEqual(change.range) && text === change.text,
  );

  if (index === -1) {
    return false;
  }

  replaceEdits.splice(index, 1);
  return true;
}
