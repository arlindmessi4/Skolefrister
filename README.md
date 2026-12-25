# Skolefrister

En liten app for å holde oversikt over skoleoppgaver og frister. Den er skrevet i HTML, CSS og JavaScript og kan brukes på både mobil og datamaskin.

## Slik kommer du i gang

Åpne `index.html` i nettleseren på en datamaskin. De andre filene må ligge i samme mappe. Du trenger ingen installasjon for å åpne appen.

1. Velg **Ny oppgave** og skriv hva du skal gjøre.
2. Legg til fag, dato og klokkeslett. Skriv et notat hvis du vil.
3. Trykk på **Lagre oppgave**. Den tidligste fristen vises øverst.
4. Trykk på oppgavens navn for å redigere eller slette den.
5. Kryss av sirkelen når du har levert. Du kan angre ved å åpne **Levert** og trykke på sirkelen igjen.

Når listen er tom, kan du velge **Prøv med eksempler**. Disse oppgavene er midlertidige og forsvinner når du legger til din første oppgave eller åpner siden på nytt.

## Kalender og filtre

En prikk i kalenderen viser en åpen frist. Velg datoen for å se oppgavene den dagen eller for å legge til en ny med datoen ferdig utfylt.

**Neste 7 dager** viser gjenstående frister i dag og de neste seks dagene. Fristen gjelder ut det valgte minuttet i enhetens lokale tid. Etter det vises oppgaven under **Forsinket** frem til du markerer den som levert.

## Lagring

Oppgavene lagres i nettleseren med `localStorage`. De følger nettadressen og synkroniseres ikke automatisk mellom enheter. Hvis du sletter nettleserdata, kan oppgavene forsvinne. Appen sender ingen varsler når den er lukket.

Velg **Sikkerhetskopi** og **Last ned kopi** før du bytter nettleser eller enhet. Bruk **Hent fra fil** for å gjenopprette oppgavene. Du må bekrefte før den nye listen erstatter den gamle. Hold sikkerhetskopier med egne oppgaver utenfor kodeprosjektet.

## Bli kjent med koden

* `index.html` inneholder oppsettet og skjemaene.
* `stil.css` styrer farger, skrift og utseendet på mobil.
* `app.js` håndterer knappene, kalenderen og lagring.
* `frister.js` regner ut hvilke frister som er aktuelle.
* `ikon.svg` er appens symbol.
* `frister.test.js` sjekker datoer, sortering og import.

## Prøv din første endring

Finn `--lilla` øverst i `stil.css`. Endre fargekoden fra `#5944d4` til `#137052`, lagre og last inn siden på nytt. Knappen **Ny oppgave** blir grønn. Lagre endringen i Git med meldingen «Bytt hovedfarge til grønn».

## Kjør testene

Med Node.js 20 eller nyere kan du kjøre alle testene fra prosjektmappen.

```sh
node --test
```

