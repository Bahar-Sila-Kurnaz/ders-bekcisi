import test from "node:test";
import assert from "node:assert/strict";
import { telefonElde, yakalandi, bekciOlustur } from "./mantik.js";

const kutu = (x1, y1, x2, y2) => ({ x1, y1, x2, y2 });

test("telefon yalnızca elle kesişince elde sayılır", () => {
  const tel = kutu(0.4, 0.4, 0.5, 0.6);
  assert.equal(telefonElde([tel], [kutu(0.45, 0.5, 0.7, 0.8)]), true);
  assert.equal(telefonElde([tel], [kutu(0.8, 0.8, 0.9, 0.9)]), false);
  assert.equal(telefonElde([tel], []), false);
});

test("kısa algılama uyarı vermez, sürekli algılama bir kez sayılır", () => {
  const b = bekciOlustur();
  assert.equal(b(true, 0).uyar, false);
  assert.equal(b(false, 2000).aktif, false);
  b(true, 3000);
  const d = b(true, 4000);
  assert.deepEqual([d.uyar, d.sayi, d.toplamMs], [true, 1, 1000]);
  assert.equal(b(true, 4200).uyar, false);
  const tekrar = b(true, 9000);
  assert.deepEqual([tekrar.uyar, tekrar.sayi], [true, 1]);
  assert.equal(b(false, 11000).aktif, false);
});

test("el şartı kapalıyken telefonun görünmesi yeter", () => {
  const tel = kutu(0.4, 0.4, 0.5, 0.6);
  assert.equal(yakalandi([tel], [], false), true);
  assert.equal(yakalandi([tel], [], true), false);
  assert.equal(yakalandi([], [], false), false);
});
