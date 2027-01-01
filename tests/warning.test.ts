import assert from "node:assert/strict";
import { test } from "node:test";
import { warning } from "../cms/warning.js";

const block = [
  "> [!WARNING] Let op",
  "> Regel met een regeleinde.  ",
  "> Eerste alinea met een [link](./tags.md).",
  ">",
  "> - Een punt",
].join("\n");

test("bewaart alinea's en lijsten in een vak met Let op", () => {
  const match = `Ervoor.\n\n${block}\n\nErna.`.match(warning.pattern);

  assert.equal(match?.[0], block);
  const fields = warning.fromBlock(match);
  assert.equal(
    fields.text,
    "Regel met een regeleinde.  \nEerste alinea met een [link](./tags.md).\n\n- Een punt",
  );
  assert.equal(warning.toBlock(fields), block);
});

test("laat een gewoon citaat ongemoeid", () => {
  assert.doesNotMatch("> Een citaat", warning.pattern);
});
