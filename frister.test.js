const test = require("node:test");
const assert = require("node:assert/strict");
const { status, lesListe, sortering, iUtvalg, flyttDag } = require("./frister.js");

const naa = new Date(2026, 11, 30, 16, 30, 19);
const eksempel = {
  id: "1", tittel: "Les kapittel 3", fag: "Norsk", dag: "2026-12-30",
  tid: "16:30", levert: false, notat: ""
};
test("Fristen er åpen ut hele det valgte minuttet", () => {
  assert.equal(status(eksempel, naa), "idag");
  assert.equal(status({ ...eksempel, tid: "16:29" }, naa), "forsinket");
  assert.equal(status({ ...eksempel, dag: "2026-12-29" }, naa), "forsinket");
});
test("De neste sju dagene inkluderer i dag og seks dager til", () => {
  assert.ok(iUtvalg(eksempel, "uke", naa));
  assert.ok(iUtvalg({ ...eksempel, dag: "2027-01-05" }, "uke", naa));
  assert.ok(!iUtvalg({ ...eksempel, dag: "2027-01-06" }, "uke", naa));
  assert.ok(!iUtvalg({ ...eksempel, dag: "2026-12-29" }, "uke", naa));
});
test("Leverte oppgaver er ute av alle aktive filtre", () => {
  const levert = { ...eksempel, levert: true, dag: "2025-12-30" };
  for (const f of ["alle", "idag", "uke", "forsinket"]) assert.ok(!iUtvalg(levert, f, naa));
  assert.ok(iUtvalg(levert, "levert", naa));
});
test("Kalenderen håndterer nyttår, skuddår og skifte av sommertid", () => {
  assert.equal(flyttDag("2026-12-31", 1), "2027-01-01");
  assert.equal(flyttDag("2024-03-01", -1), "2024-02-29");
  assert.equal(flyttDag("2026-03-28", 2), "2026-03-30");
  assert.equal(flyttDag("2026-10-24", 2), "2026-10-26");
});
test("Oppgavene sorteres først etter dato og så etter klokkeslett", () => {
  const liste = [eksempel, { ...eksempel, tid: "11:00" }, { ...eksempel, dag: "2027-01-01", tid: "00:00" }];
  assert.deepEqual(liste.sort(sortering).map(o => o.tid), ["11:00", "16:30", "00:00"]);
});
test("Import beholder gyldige felt og avviser ugyldige oppgaver", () => {
  assert.deepEqual(lesListe([{ ...eksempel, annet: true }]), [eksempel]);
  assert.throws(() => lesListe([eksempel, eksempel]));
  for (const feil of [{ dag: "2026-02-29" }, { dag: "2026-04-31" }, { tid: "24:01" }, { fag: " " }, { levert: 1 }]) {
    assert.throws(() => lesListe([{ ...eksempel, ...feil }]));
  }
});
