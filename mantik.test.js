import test from "node:test";
import assert from "node:assert/strict";
import { bekciOlustur } from "./mantik.js";

test("tek karelik algılama uyarı vermez, süren algılama bir kez sayılır", () => {
  const b = bekciOlustur();
  assert.equal(b(true, 0).uyar, false);
  assert.equal(b(false, 2000).aktif, false);
  b(true, 3000);
  const d = b(true, 3400);
  assert.deepEqual([d.uyar, d.sayi, d.toplamMs], [true, 1, 400]);
  assert.equal(b(true, 3600).uyar, false);
  const tekrar = b(true, 8400);
  assert.deepEqual([tekrar.uyar, tekrar.sayi], [true, 1]);
  assert.equal(b(false, 10000).aktif, false);
});
