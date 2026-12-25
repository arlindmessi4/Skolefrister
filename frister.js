// Alle frister tolkes i den lokale tidssonen på brukerens enhet.
const Frister = (() => {
  const toSifre = tall => String(tall).padStart(2, "0");

  function datoTekst(dato) {
    return [dato.getFullYear(), toSifre(dato.getMonth() + 1), toSifre(dato.getDate())].join("-");
  }

  function somDato(dag) {
    return new Date(dag + "T12:00:00");
  }

  function flyttDag(dag, antall) {
    const dato = somDato(dag);
    dato.setDate(dato.getDate() + antall);
    return datoTekst(dato);
  }

  function sortering(a, b) {
    const fristA = a.dag + a.tid;
    const fristB = b.dag + b.tid;
    if (fristA === fristB) return a.tittel.localeCompare(b.tittel, "nb");
    return fristA < fristB ? -1 : 1;
  }

  function status(oppgave, naa = new Date()) {
    if (oppgave.levert) return "levert";
    const iDag = datoTekst(naa);
    const klokke = toSifre(naa.getHours()) + ":" + toSifre(naa.getMinutes());
    if (oppgave.dag + oppgave.tid < iDag + klokke) return "forsinket";
    if (oppgave.dag === iDag) return "idag";
    if (oppgave.dag < flyttDag(iDag, 7)) return "uke";
    return "senere";
  }

  function iUtvalg(oppgave, filter, naa) {
    const verdi = status(oppgave, naa);
    if (filter === "alle") return verdi !== "levert";
    if (filter === "uke") return verdi === "idag" || verdi === "uke";
    return verdi === filter;
  }

  // Kopier bare kjente felt fra en sikkerhetskopi og avvis feil før listen byttes.
  function lesListe(data) {
    if (!Array.isArray(data)) throw new Error("Mangler oppgaveliste");
    const brukteId = new Set();
    return data.map(({ id, tittel, fag, dag, tid, notat, levert }) => {
      if (typeof id !== "string" || !/^[a-zA-Z0-9-]{1,70}$/.test(id) || brukteId.has(id) ||
          typeof tittel !== "string" || !tittel.trim() || tittel.length > 120 ||
          typeof fag !== "string" || !fag.trim() || fag.length > 40 ||
          typeof notat !== "string" || notat.length > 3000 || typeof levert !== "boolean" ||
          typeof dag !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dag) || dag < "1900-01-01" ||
          datoTekst(somDato(dag)) !== dag ||
          typeof tid !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(tid)) {
        throw new Error("Ugyldig oppgave");
      }
      brukteId.add(id);
      return { id, tittel: tittel.trim(), fag: fag.trim(), dag, tid, notat, levert };
    });
  }
  return { datoTekst, somDato, flyttDag, sortering, status, iUtvalg, lesListe };
})();

if (typeof module !== "undefined") module.exports = Frister;
