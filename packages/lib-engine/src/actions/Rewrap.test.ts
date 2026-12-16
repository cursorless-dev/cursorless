import assert from "node:assert/strict";
import type {
  Disposable,
  EditableTextEditor,
  TextDocumentChangeEvent,
} from "@cursorless/lib-common";
import { FakeIDE, InMemoryTextEditor, Range } from "@cursorless/lib-common";
import { RangeUpdater } from "../core/updateSelections/RangeUpdater";
import type { ModifierStageFactory } from "../processTargets/ModifierStageFactory";
import type { Target } from "../typings/target.types";
import { Rewrap, getOpeningText } from "./Rewrap";

suite("Rewrap getOpeningText", () => {
  test("keeps string prefix when rewrapping with a quote in Python", () => {
    assert.equal(getOpeningText("f'", '"', "python"), 'f"');
    assert.equal(getOpeningText("rb'", '"', "python"), 'rb"');
    assert.equal(getOpeningText("F'", '"', "python"), 'F"');
  });

  test("does not keep a prefix that Python does not define", () => {
    assert.equal(getOpeningText("x'", '"', "python"), '"');
  });

  test("does not keep prefix in languages without string prefixes", () => {
    assert.equal(getOpeningText("f'", '"', "javascript"), '"');
  });

  test("does not add prefix to unprefixed delimiters", () => {
    assert.equal(getOpeningText('"', "{", "python"), "{");
    assert.equal(getOpeningText("(", "[", "python"), "[");
    assert.equal(getOpeningText("'", '"', "python"), '"');
  });

  test("does not keep prefix when the new delimiter is not a quote", () => {
    assert.equal(getOpeningText("f'", "{", "python"), "{");
  });
});

suite("Rewrap.run", () => {
  test("repacks f-string with a double quote and keeps the prefix", async () => {
    const ide = new TestIDE();
    const editor = new InMemoryTextEditor({
      ide,
      content: "f'air'",
      languageId: "python",
    });
    const rangeUpdater = new RangeUpdater(ide);
    const rewrap = new Rewrap(
      ide,
      rangeUpdater,
      {} as unknown as ModifierStageFactory,
    );

    const open = makeTarget(editor, new Range(0, 0, 0, 2), "f'");
    const close = makeTarget(editor, new Range(0, 5, 0, 6), "'");
    const content = makeTarget(editor, new Range(0, 2, 0, 5), "air", [
      open,
      close,
    ]);

    await rewrap.run([content], '"', '"');

    assert.equal(editor.document.getText(), 'f"air"');
  });
});

function makeTarget(
  editor: InMemoryTextEditor,
  contentRange: Range,
  contentText: string,
  boundary?: Target[],
): Target {
  const target = {
    editor,
    contentRange,
    contentText,
    isReversed: false,
    hasExplicitRange: true,
    getBoundary: () => boundary,
  } as unknown as Target;
  (target as { thatTarget: Target }).thatTarget = target;
  return target;
}

class TestIDE extends FakeIDE {
  private textDocumentChangeListeners: ((
    event: TextDocumentChangeEvent,
  ) => void)[] = [];

  override getEditableTextEditor = (
    editor: EditableTextEditor,
  ): EditableTextEditor => editor;

  override onDidChangeTextDocument = (
    listener: (event: TextDocumentChangeEvent) => void,
  ): Disposable => {
    this.textDocumentChangeListeners.push(listener);

    return {
      dispose: () => {
        this.textDocumentChangeListeners =
          this.textDocumentChangeListeners.filter(
            (candidate) => candidate !== listener,
          );
      },
    };
  };

  override emitDidChangeTextDocument = (event: TextDocumentChangeEvent) => {
    for (const listener of this.textDocumentChangeListeners) {
      listener(event);
    }
  };
}
