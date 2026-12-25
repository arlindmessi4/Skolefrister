"use strict";

const { datoTekst, somDato, flyttDag, sortering, status, iUtvalg, lesListe } = Frister;
const finn = id => document.getElementById(id);
const skjema = finn("skjema");
const felt = skjema.elements;
const noekkel = "skolefrister.1";
const fagforslag = ["Norsk", "Engelsk", "Historie", "Matematikk", "Psykologi", "Religion og etikk", "Rettslære", "Samfunnsøkonomi"];
const farger = [
  ["#6242a5", "#f0e9ff"], ["#2259a8", "#e7f1ff"], ["#147251", "#e2f6ec"],
  ["#9a4a09", "#fff0d9"], ["#aa3769", "#ffeaf4"], ["#126f80", "#e1f7fa"]
];
const perioder = { alle: "Alle", idag: "I dag", uke: "Neste 7 dager", forsinket: "Forsinket" };
const iDag = () => datoTekst(new Date());
const stor = ord => ord[0].toLocaleUpperCase("nb") + ord.slice(1);
function norsk(dag, valg) {
  return somDato(dag).toLocaleDateString("nb-NO", valg);
}
function visDato(dag) {
  return norsk(dag, { day: "numeric", month: "short", year: dag.slice(0, 4) !== iDag().slice(0, 4) ? "numeric" : undefined });
}
function lag(type, tekst, klasse) {
  const element = document.createElement(type);
  if (tekst) element.textContent = tekst;
  if (klasse) element.className = klasse;
  return element;
}
function knapp(tekst, handling, klasse) {
  const element = lag("button", tekst, klasse);
  element.type = "button";
  element.onclick = handling;
  return element;
}
function ikon(navn) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const bruk = document.createElementNS(svg.namespaceURI, "use");
  bruk.setAttribute("href", "#" + navn);
  svg.setAttribute("aria-hidden", "true");
  svg.append(bruk);
  return svg;
}

let side = "oversikt";
let filter = "alle";
let fagvalg = "";
let valgtDag = iDag();
let maaned = iDag().slice(0, 7) + "-01";
let endrerId = null;
let eksempler = false;
let oppgaver = [];
let varselTid;
let kanSkrive = true;
function meld(tekst) {
  clearTimeout(varselTid);
  finn("melding").textContent = tekst;
  finn("melding").hidden = false;
  varselTid = setTimeout(() => { finn("melding").hidden = true; }, 3200);
}
function lagreFeil() {
  finn("lagrestatus").textContent = "Ikke lagret. Last ned en kopi.";
  finn("lagrestatus").classList.add("feil");
}
try {
  oppgaver = lesListe(JSON.parse(localStorage.getItem(noekkel) ?? "[]"));
} catch {
  // Ikke skriv over en uleselig liste.
  kanSkrive = false;
  lagreFeil();
}
function oppdater() {
  if (!eksempler && kanSkrive) {
    try {
      localStorage.setItem(noekkel, JSON.stringify(oppgaver));
      finn("lagrestatus").textContent = "Lagres i denne nettleseren";
      finn("lagrestatus").classList.remove("feil");
    } catch { lagreFeil(); }
  }
  tegn();
}

function visSide(navn, dag = iDag()) {
  side = navn;
  filter = "alle";
  fagvalg = "";
  valgtDag = dag;
  maaned = dag.slice(0, 7) + "-01";
  tegn();
}
function tegn() {
  const naa = new Date();
  const timer = naa.getHours();
  const hilsen = timer < 5 || timer >= 18 ? "God kveld!" : timer < 10 ? "God morgen!" : timer < 15 ? "God dag!" : "God ettermiddag!";
  document.body.dataset.side = side;
  document.querySelectorAll("[data-vis]").forEach(knapp => {
    if (knapp.dataset.vis === side) knapp.setAttribute("aria-current", "page");
    else knapp.removeAttribute("aria-current");
  });
  finn("dagsdato").textContent = stor(norsk(iDag(), { weekday: "long", day: "numeric", month: "long" }));
  finn("dagsikon").setAttribute("href", timer < 6 || timer >= 18 ? "#maanen" : "#sol");
  finn("hilsen").textContent = hilsen;
  const antall = oppgaver.filter(o => iUtvalg(o, "uke", naa)).length;
  const sen = oppgaver.filter(o => iUtvalg(o, "forsinket", naa)).length;
  let tekst = antall === 0 ? "Du har ingen frister de neste 7 dagene." :
    "Du har " + antall + (antall === 1 ? " frist" : " frister") + " de neste 7 dagene.";
  if (sen) tekst += " " + sen + (sen === 1 ? " oppgave" : " oppgaver") + " er forsinket.";
  if (!oppgaver.length) tekst = "Samle oppgavene dine og se hva som haster først.";
  finn("oppsummering").textContent = tekst;
  finn("demoRad").hidden = !eksempler;

  const fag = [...new Set(oppgaver.map(o => o.fag))].sort((a,b) => a.localeCompare(b, "nb"));
  if (!fag.includes(fagvalg)) fagvalg = "";
  const fagfilter = finn("fagfilter");
  fagfilter.replaceChildren(new Option("Alle fag", ""), ...fag.map(f => new Option(f, f)));
  fagfilter.value = fagvalg;
  finn("valgtFag").textContent = fagvalg || "Alle fag";
  finn("fagliste").replaceChildren(...[...new Set([...fag,...fagforslag])].map(f => new Option(f, f)));

  const iFag = oppgaver.filter(o => !fagvalg || o.fag === fagvalg);
  const paadato = side === "kalender";
  const levert = side === "levert";
  finn("listeNavn").textContent = paadato ? "Frister " + visDato(valgtDag) : levert ? "Leverte oppgaver" : "Mine oppgaver";
  finn("perioder").replaceChildren();
  if (side === "oversikt") {
    for (const [verdi, navn] of Object.entries(perioder)) {
      const antall = iFag.filter(o => iUtvalg(o, verdi, naa)).length;
      const valg = knapp(navn, () => { filter = verdi; tegn(); });
      if (antall) valg.append(lag("span", String(antall)));
      valg.setAttribute("aria-pressed", String(filter === verdi));
      finn("perioder").append(valg);
    }
  }
  const synlige = iFag.filter(o => paadato ? o.dag === valgtDag : iUtvalg(o, levert ? "levert" : filter, naa));
  synlige.sort(sortering);
  if (levert) synlige.reverse();
  finn("liste").replaceChildren(...synlige.map(o => oppgaveKort(o, naa)));
  if (!synlige.length) tomListe();
  tegnKalender(iFag);
}

function tomListe() {
  const tom = lag("div", "", "tom");
  const merke = lag("div", "", "tomikon");
  merke.append(ikon(side === "kalender" ? "kal" : "ferdig"));
  tom.append(merke);
  const nyStart = !oppgaver.length && side === "oversikt" && filter === "alle";
  const tittel = side === "kalender" ? "Ingen frister denne dagen" :
    side === "levert" ? "Ingen leverte oppgaver" :
    ({ alle: nyStart ? "Legg inn din første oppgave" : "Ingen åpne oppgaver", idag: "Ingen flere frister i dag",
      uke: "Ingen frister de neste 7 dagene", forsinket: "Ingen forsinkede oppgaver" })[filter];
  tom.append(lag("h3", tittel));
  if (fagvalg) {
    tom.append(knapp("Vis alle fag", () => { fagvalg = ""; tegn(); }, "lenke"));
  } else if (side === "levert") {
    tom.append(lag("p", "Kryss av en oppgave når du har levert den, så finner du den her."));
  } else if (nyStart) {
    tom.append(lag("p", "Velg «Ny oppgave» og fyll inn fag og frist."));
    const demo = knapp("Prøv med eksempler", visEksempler, "lenke");
    demo.prepend(ikon("eks"));
    tom.append(demo);
  } else {
    const leggTil = knapp(side === "kalender" ? "Ny oppgave denne dagen" : "Ny oppgave", () => aapne(), "lenke");
    leggTil.prepend(ikon("pluss"));
    tom.append(leggTil);
  }
  finn("liste").append(tom);
}

function oppgaveKort(o, naa) {
  const kort = lag("article", "", "kort");
  const kryss = knapp("", () => {
    o.levert = !o.levert;
    oppdater();
    meld(o.levert ? "Flyttet til Levert" : "Flyttet til Mine oppgaver");
  }, "avkryss");
  kryss.setAttribute("aria-label", (o.levert ? "Angre levering av " : "Merk som levert: ") + o.tittel);
  kryss.setAttribute("aria-pressed", String(o.levert));
  const hake = lag("span");
  hake.append(ikon("sjekk"));
  kryss.append(hake);
  const rad = knapp("", () => aapne(o), "detaljer");
  const innhold = lag("span");
  const fag = lag("span", o.fag, "merke");
  const indeks = [...o.fag.toLowerCase()].reduce((sum, bokstav) => sum + bokstav.codePointAt(0), 0);
  const [farge, bak] = farger[indeks % farger.length];
  fag.style.setProperty("--farge", farge);
  fag.style.setProperty("--bak", bak);
  innhold.append(lag("span", o.tittel, "tittel"), fag);
  const verdi = status(o, naa);
  const frist = lag("span", "", "frist " + verdi);
  const dag = o.dag === iDag() ? "I dag" : o.dag === flyttDag(iDag(), 1) ? "I morgen" : visDato(o.dag);
  frist.append(lag("span", verdi === "forsinket" ? "Forsinket" : dag));
  frist.append(lag("small", (verdi === "forsinket" ? dag + " " : "kl. ") + o.tid));
  rad.title = "Åpne eller rediger";
  rad.append(innhold, frist);
  kort.append(kryss, rad);
  return kort;
}

function tegnKalender(liste) {
  const start = somDato(maaned);
  finn("maanedsnavn").textContent = stor(norsk(maaned, { month: "long", year: "numeric" }));
  const foer = (start.getDay() + 6) % 7;
  const dager = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const ruter = Math.ceil((foer + dager) / 7) * 7;
  const aapne = new Set(liste.filter(o => !o.levert).map(o => o.dag));
  const kalender = finn("dager");
  kalender.replaceChildren();
  finn("forrige").disabled = maaned === "1900-01-01";
  finn("neste").disabled = maaned === "9999-12-01";
  for (let i = 0; i < ruter; i++) {
    const dag = flyttDag(maaned, i - foer);
    if (dag < "1900-01-01" || dag.length !== 10) { kalender.append(lag("span")); continue; }
    const dato = knapp(String(somDato(dag).getDate()), () => {
      side = "kalender";
      valgtDag = dag;
      maaned = dag.slice(0, 7) + "-01";
      tegn();
    });
    dato.setAttribute("aria-label", norsk(dag, { dateStyle: "long" }) + (aapne.has(dag) ? ", åpen frist" : ""));
    dato.classList.toggle("annen", i < foer || i >= foer + dager);
    dato.classList.toggle("punkt", aapne.has(dag));
    if (dag === iDag()) dato.setAttribute("aria-current", "date");
    dato.setAttribute("aria-pressed", String(side === "kalender" && dag === valgtDag));
    kalender.append(dato);
  }
}
function byttMaaned(steg) {
  const dato = somDato(maaned);
  dato.setMonth(dato.getMonth() + steg);
  maaned = datoTekst(dato);
  if (side === "kalender") valgtDag = maaned;
  tegn();
}

function nyId() {
  return globalThis.crypto?.randomUUID?.() ?? Date.now() + "-" + Math.random().toString(36).slice(2);
}

function aapne(oppgave) {
  endrerId = oppgave?.id ?? null;
  const endrer = endrerId !== null;
  finn("skjemaNavn").textContent = endrer ? "Rediger oppgave" : "Ny oppgave";
  finn("lagre").textContent = endrer ? "Lagre endringer" : "Lagre oppgave";
  finn("slett").hidden = !endrer;
  felt.tittel.value = oppgave?.tittel ?? "";
  felt.fag.value = oppgave?.fag ?? fagvalg;
  felt.dag.value = oppgave?.dag ?? (side === "kalender" ? valgtDag : iDag());
  felt.tid.value = oppgave?.tid ?? "23:59";
  felt.notat.value = oppgave?.notat ?? "";
  felt.tittel.setCustomValidity("");
  felt.fag.setCustomValidity("");
  finn("rediger").showModal();
}
for (const feltNavn of ["tittel", "fag"]) {
  felt[feltNavn].oninput = () => felt[feltNavn].setCustomValidity("");
}
skjema.onsubmit = hendelse => {
  hendelse.preventDefault();
  for (const navn of ["tittel", "fag"]) {
    if (!felt[navn].value.trim()) {
      felt[navn].setCustomValidity("Fyll inn dette feltet.");
      felt[navn].reportValidity();
      return;
    }
  }
  const gammel = oppgaver.find(o => o.id === endrerId);
  const fag = felt.fag.value.trim();
  const oppgave = {
    id: endrerId ?? nyId(), tittel: felt.tittel.value.trim(),
    fag: oppgaver.find(o => o.fag.toLowerCase() === fag.toLowerCase())?.fag ?? fag,
    dag: felt.dag.value, tid: felt.tid.value, notat: felt.notat.value.trim(), levert: gammel?.levert ?? false
  };
  if (!gammel && eksempler) {
    oppgaver = [];
    eksempler = false;
  }
  if (gammel) Object.assign(gammel, oppgave);
  else oppgaver.push(oppgave);
  finn("rediger").close();
  if (side === "kalender") {
    valgtDag = oppgave.dag;
    maaned = valgtDag.slice(0, 7) + "-01";
  } else {
    side = oppgave.levert ? "levert" : "oversikt";
    filter = "alle";
  }
  fagvalg = "";
  oppdater();
  meld(eksempler ? "Eksempel endret midlertidig" : gammel ? "Oppgaven er endret" : "Oppgaven er lagt til");
};

function bekreft(tittel, tekst, handling, utfoer) {
  const dialog = finn("bekreft");
  finn("sporsmaal").textContent = tittel;
  finn("varsel").textContent = tekst;
  finn("ja").textContent = handling;
  dialog.returnValue = "nei";
  dialog.onclose = () => { if (dialog.returnValue === "ja") utfoer(); };
  dialog.showModal();
}
finn("slett").onclick = () => {
  bekreft("Slette oppgaven?", "Du kan ikke angre slettingen.", "Slett", () => {
    oppgaver = oppgaver.filter(o => o.id !== endrerId);
    finn("rediger").close();
    if (eksempler && !oppgaver.length) eksempler = false;
    oppdater();
    meld("Oppgaven er slettet");
  });
};

function visEksempler() {
  if (oppgaver.length) return;
  eksempler = true;
  oppgaver = [
    ["Skriv et essay om flertallets makt", "Norsk", 1, "14:00", "Bruk et eksempel fra En folkefiende."],
    ["Forbered fagsamtale", "Psykologi", 3, "09:00", "Forklar sammenhengen mellom stress og sårbarhet."],
    ["Presentasjon om første verdenskrig", "Historie", 6, "12:00", "Finn et kart og to kilder."]
  ].map(([tittel, fag, dager, tid, notat]) => ({
    id: nyId(), tittel, fag, dag: flyttDag(iDag(), dager), tid, notat, levert: false
  }));
  visSide("oversikt");
}
finn("fjernDemo").onclick = () => {
  if (!eksempler) return;
  oppgaver = [];
  eksempler = false;
  visSide("oversikt");
};

finn("lagring").onclick = () => {
  finn("filfeil").textContent = "";
  finn("lastNed").disabled = !oppgaver.length || eksempler;
  finn("kopi").showModal();
};
finn("lastNed").onclick = () => {
  const kopi = JSON.stringify({ skolefrister: 1, oppgaver }, null, 2);
  const fil = new Blob([kopi], { type: "application/json" });
  const lenke = lag("a");
  lenke.href = URL.createObjectURL(fil);
  lenke.download = "skolefrister_" + iDag() + ".json";
  document.body.append(lenke);
  lenke.click();
  lenke.remove();
  setTimeout(() => URL.revokeObjectURL(lenke.href), 30000);
};
finn("lesInn").onclick = () => finn("fil").click();
finn("fil").onchange = async event => {
  const fil = event.target.files[0];
  if (!fil) return;
  event.target.value = "";
  finn("filfeil").textContent = "";
  try {
    const data = JSON.parse(await fil.text());
    if (data.skolefrister !== 1) throw new Error();
    const liste = lesListe(data.oppgaver);
    const antall = liste.length === 1 ? "én oppgave" : liste.length + " oppgaver";
    bekreft("Hente sikkerhetskopien?", "Listen du har nå, blir erstattet med " + antall + " fra filen.", "Erstatt listen", () => {
      eksempler = false;
      kanSkrive = true;
      oppgaver = liste;
      finn("kopi").close();
      visSide("oversikt");
      oppdater();
      meld("Sikkerhetskopien er hentet");
    });
  } catch {
    finn("filfeil").textContent = "Velg en gyldig sikkerhetskopi fra Skolefrister. Listen er uendret.";
  }
};

document.querySelectorAll("[data-vis]").forEach(b => b.onclick = () => visSide(b.dataset.vis));
document.querySelectorAll("[data-lukk]").forEach(b => b.onclick = () => b.closest("dialog").close());
finn("hjem").onclick = () => visSide("oversikt");
finn("ny").onclick = () => aapne();
finn("idag").onclick = () => visSide("kalender");
finn("forrige").onclick = () => byttMaaned(-1);
finn("neste").onclick = () => byttMaaned(1);
finn("fagfilter").onchange = event => { fagvalg = event.target.value; tegn(); };
window.addEventListener("storage", event => {
  if (event.key !== noekkel) return;
  try {
    oppgaver = lesListe(JSON.parse(event.newValue ?? "[]"));
    eksempler = false;
    tegn();
  } catch { lagreFeil(); }
});
document.addEventListener("visibilitychange", () => { if (!document.hidden) tegn(); });
tegn();
setInterval(() => { if (!document.hidden && !document.querySelector("dialog[open]")) tegn(); }, 60000);
