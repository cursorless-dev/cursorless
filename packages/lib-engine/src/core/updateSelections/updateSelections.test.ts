import assert from "node:assert/strict";
import type {
  Disposable,
  TextDocumentChangeEvent,
} from "@cursorless/lib-common";
import {
  FakeIDE,
  InMemoryTextEditor,
  Range,
  Selection,
} from "@cursorless/lib-common";
import { RangeUpdater } from "./RangeUpdater";
import { performEditsAndUpdateSelections } from "./updateSelections";

suite("performEditsAndUpdateSelections", () => {
  test("treats CRLF-normalized replace inserts as replace edits", async () => {
    const ide = new TestIDE();
    const editor = new InMemoryTextEditor({
      ide,
      content: "abc\r\ndef",
    });
    const rangeUpdater = new RangeUpdater(ide);
    const selection = new Selection(0, 3, 0, 3);

    const { updated } = await performEditsAndUpdateSelections({
      rangeUpdater,
      editor,
      edits: [
        {
          range: new Range(0, 3, 0, 3),
          text: "\n",
          isReplace: true,
        },
      ],
      preserveCursorSelections: true,
      selections: { updated: [selection] },
    });

    assert.equal(editor.document.getText(), "abc\r\n\r\ndef");
    assert.equal(updated.length, 1);
    assert.equal(updated[0].anchor.line, 0);
    assert.equal(updated[0].anchor.character, 3);
    assert.equal(updated[0].active.line, 0);
    assert.equal(updated[0].active.character, 3);
  });

  for (const eol of ["\n", "\r\n"]) {
    test(`handles identical insert and replace edits at the cursor, eol ${JSON.stringify(eol)}`, async () => {
      const ide = new TestIDE();
      const editor = new InMemoryTextEditor({
        ide,
        content: `a${eol}${eol}b`,
      });
      const range = new Range(1, 0, 1, 0);

      const { updated } = await performEditsAndUpdateSelections({
        rangeUpdater: new RangeUpdater(ide),
        editor,
        edits: [
          { range, text: "\n", isReplace: false },
          { range, text: "\n", isReplace: true },
        ],
        preserveCursorSelections: true,
        selections: { updated: [new Selection(1, 0, 1, 0)] },
      });

      assert.equal(editor.document.getText(), `a${eol.repeat(4)}b`);
      assert.deepEqual(updated, [new Selection(2, 0, 2, 0)]);
    });
  }
});

class TestIDE extends FakeIDE {
  private textDocumentChangeListeners: ((
    event: TextDocumentChangeEvent,
  ) => void)[] = [];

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
