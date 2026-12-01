# Slik endrer du nettsiden til LUN Tann

Denne veiledningen er for deg som skal endre tekster, priser, åpningstider eller bilder på nettsiden. Du trenger ikke kunne noe om programmering.

## Kort om hvordan det fungerer

- All tekst på nettsiden ligger i vanlige tekstfiler i mappen **`innhold`**.
- Du endrer filene direkte på github.com, i nettleseren.
- Når du lagrer en endring, oppdateres nettsiden **automatisk** i løpet av noen minutter.
- Hvis noe skulle gå galt, blir den gamle versjonen av nettsiden liggende. Du kan ikke ødelegge nettsiden ved et uhell.

**Før du starter:** Du trenger en (gratis) bruker på [github.com](https://github.com), og du må være invitert til repoet. Det ordner Rune.

---

## Hvilken fil skal jeg endre?

| Jeg vil endre … | Fil (norsk) | Fil (engelsk) |
|---|---|---|
| Telefon, e-post, adresse, **åpningstider** | [`innhold/klinikk.md`](innhold/klinikk.md) | *(samme fil for begge språk)* |
| **Priser** | [`innhold/no/priser.md`](innhold/no/priser.md) | [`innhold/en/priser.md`](innhold/en/priser.md) |
| Behandlinger (tekst og «fra»-pris) | [`innhold/no/behandlinger.md`](innhold/no/behandlinger.md) | [`innhold/en/behandlinger.md`](innhold/en/behandlinger.md) |
| Ansatte | [`innhold/no/team.md`](innhold/no/team.md) | [`innhold/en/team.md`](innhold/en/team.md) |
| Forsiden | [`innhold/no/forside.md`](innhold/no/forside.md) | [`innhold/en/forside.md`](innhold/en/forside.md) |
| Om oss og historikk | [`innhold/no/om-oss.md`](innhold/no/om-oss.md) | [`innhold/en/om-oss.md`](innhold/en/om-oss.md) |
| Pasientinfo | [`innhold/no/pasientinfo.md`](innhold/no/pasientinfo.md) | [`innhold/en/pasientinfo.md`](innhold/en/pasientinfo.md) |
| Kontaktside (veibeskrivelse) | [`innhold/no/kontakt.md`](innhold/no/kontakt.md) | [`innhold/en/kontakt.md`](innhold/en/kontakt.md) |
| Personvern | [`innhold/no/personvern.md`](innhold/no/personvern.md) | [`innhold/en/personvern.md`](innhold/en/personvern.md) |
| Bilder | mappen [`public/bilder`](public/bilder) | |

> **Husk den engelske siden.** Når du endrer en pris eller tekst på norsk, bør du gjøre den samme endringen i den engelske filen. Åpningstider og kontaktinfo står bare ett sted og gjelder begge språk.

---

## Slik endrer du en fil – steg for steg

1. Gå til repoet på github.com og klikk deg inn i mappen **`innhold`**, deretter **`no`** (norsk) eller **`en`** (engelsk).
2. Klikk på filen du vil endre, for eksempel **`priser.md`**.
3. Klikk på **blyanten** ✏️ øverst til høyre over teksten («Edit this file»).
4. Gjør endringen i teksten.
5. Vil du se hvordan det blir? Klikk på fanen **Preview** øverst.
6. Klikk den grønne knappen **Commit changes…** øverst til høyre.
7. Skriv en kort beskrivelse av hva du har endret, for eksempel *«Ny pris på tannbleking»*.
8. La valget **Commit directly to the main branch** stå, og klikk **Commit changes**.
9. Vent noen minutter, og last inn nettsiden på nytt. Endringen er nå publisert.

---

## De få reglene du må kunne

Filene bruker noen enkle tegn for å vise hva som er overskrifter og lister. Dette er alt du trenger:

| Slik skriver du | Betyr |
|---|---|
| `# Tekst` | Stor overskrift øverst på siden |
| `## Tekst` | Overskrift for en del eller boks |
| `### Tekst` | En enkelt behandling (bare i `behandlinger.md`) |
| `- Tekst: verdi` | En linje i en liste – for eksempel en pris eller en åpningstid |
| Tom linje | Nytt avsnitt |
| `**tekst**` | **Fet tekst** |
| `[Se prislisten](/priser/)` | En lenke |
| `<!-- … -->` | Hjelpetekst øverst i filen. Den vises **ikke** på nettsiden. |

**Viktig om lister med kolon:** I linjer som `- Røntgen per bilde: kr 160` er det teksten **før** kolon som er beskrivelsen, og teksten **etter** kolon som er prisen eller verdien. Husk mellomrom etter kolon.

---

## Vanlige oppgaver

### Endre en pris

Åpne `innhold/no/priser.md` og finn linjen. Endre bare tallet:

```
- Røntgen per bilde: kr 160
```
blir
```
- Røntgen per bilde: kr 175
```

Gjør det samme i `innhold/en/priser.md` (der står det `NOK 160`).

### Legge til en ny pris

Legg til en ny linje under riktig overskrift, med samme oppsett:

```
## Tannbleking
- Én kjeve: kr 2 100
- Begge kjever: kr 3 990
- Oppfriskning: kr 900
```

### Lage en ny prisgruppe

Skriv en ny overskrift med `##`, og prisene under:

```
## Tannregulering
- Konsultasjon: kr 500
```

### Endre åpningstider

Åpne `innhold/klinikk.md`. Skriv tiden etter kolon, eller `Stengt`:

```
- Fredag: 08–14
- Lørdag: Stengt
```

Nettsiden slår automatisk sammen like dager («Tirsdag–torsdag 08–16») og oversetter til engelsk.

### Endre teksten om en behandling

Åpne `innhold/no/behandlinger.md`. Hver behandling ser slik ut:

```
### Tannbleking
Pris: Fra kr 2 100
Lysere tenner med bleking av én eller begge kjever.
```

- Endre teksten under fritt. Du kan skrive flere avsnitt.
- Linjen `Pris:` er valgfri. Slett hele linjen hvis du ikke vil vise pris.

### Legge til en ny behandling

Kopier en hel behandling (fra `###` til linjen før neste `###`), lim den inn der du vil ha den, og endre teksten. Rekkefølgen i filen er rekkefølgen på nettsiden.

### Legge til eller fjerne en ansatt

Åpne `innhold/no/team.md`. Hver person ser slik ut:

```
## Lene Danielsen
Rolle: Tannlege
- Utdannet ved Det odontologiske fakultet i Oslo, 1998
- Offentlig godkjent i implantatprotetikk
```

- **Ny ansatt:** kopier en hel blokk og endre teksten.
- **Fjerne en ansatt:** slett hele blokken, fra `##` og ned til neste `##`.
- Gjør det samme i `innhold/en/team.md`.

### Legge inn eller bytte et bilde

1. Gå til mappen **`public/bilder`** i repoet.
2. Klikk **Add file** → **Upload files**, og dra bildet inn.
3. Bildet må ha riktig filnavn:

| Filnavn | Vises på |
|---|---|
| `klinikk.jpg` | Det store bildet på forsiden |
| `om-oss.jpg` | Om oss-siden |
| `team/lene-danielsen.jpg` | Portrett av Lene Danielsen |

Portretter legges i mappen `public/bilder/team`. Filnavnet er personens navn med små bokstaver og bindestrek i stedet for mellomrom. **æ, ø, å** skrives som **ae, o, a** (for eksempel `team/arnhild-pedersen.jpg`). Bildet kan være `.jpg`, `.png` eller `.webp`.

4. Klikk **Commit changes**.

Tips: Bruk bilder som er rundt 1600 piksler brede. Veldig store bilder fra kamera gjør siden treg.

---

## Har endringen blitt publisert?

1. Klikk på fanen **Actions** øverst i repoet.
2. Øverst i listen ser du endringen din:
   - 🟡 **Gul sirkel** – nettsiden er under oppdatering. Vent litt.
   - ✅ **Grønn hake** – endringen er publisert.
   - ❌ **Rødt kryss** – noe gikk galt. Den gamle nettsiden ligger fortsatt ute, så ingen pasienter ser feilen. Ta kontakt med Rune.

## Angre en endring

1. Åpne filen du endret, og klikk **History** øverst til høyre.
2. Klikk på endringen før din for å se hvordan teksten så ut.
3. Kopier den gamle teksten inn igjen og lagre som vanlig.

Er du usikker, ta kontakt med Rune – alle tidligere versjoner er lagret og kan alltid hentes tilbake.

## Dette bør du ikke endre

- Filer utenfor mappene **`innhold`** og **`public/bilder`**.
- **Navnet** på filene i `innhold`. Nettsiden leter etter akkurat disse navnene.
- Overskriftene i `innhold/klinikk.md` (`## Kontakt`, `## Åpningstider`) og ordene før kolon der (`Telefon`, `Mandag` osv.).
