# LUN Tann – nettside

Nettsiden til tannlegekontoret LUN Tann AS (Tannlegene i Majorstuhuset, Kirkeveien 64A, Oslo). Erstatter tannlegenedogd.no. Statisk Astro-side på norsk og engelsk, publisert til Azure Static Web Apps via GitHub Actions.

## Viktigste prinsipp

**Tannlegene skal selv kunne endre tekst og priser på github.com uten teknisk kunnskap.** Alt redigerbart innhold ligger som vanlig markdown i `innhold/`, og `REDIGERING.md` er veiledningen deres. Hver endring du gjør må bevare dette:

- Ikke innfør frontmatter, YAML, JSON eller komponenter i `innhold/`. Bare `#`-overskrifter, avsnitt og `- Etikett: verdi`-linjer.
- Tolkningen i `src/lib/innhold.ts` skal være tilgivende: en feilskrevet linje skal vises som den er, aldri stoppe byggingen.
- Endrer du formatet eller filnavn i `innhold/`, oppdater `REDIGERING.md` og hjelpeteksten (`<!-- … -->`) øverst i filen i samme endring.
- Ny tekst som skal vises på siden hører hjemme i `innhold/` (norsk og engelsk), ikke hardkodet i en mal. Faste knappetekster ligger i `src/i18n.ts`.

## Struktur

```
innhold/klinikk.md      telefon, e-post, adresse, åpningstider (felles for begge språk)
innhold/no/*.md         norske tekster: forside, behandlinger, team, om-oss, priser, pasientinfo, kontakt, personvern
innhold/en/*.md         engelske tekster, samme filnavn og struktur
public/bilder/          klinikk.jpg, om-oss.jpg, team/<navn-slug>.jpg (vises automatisk hvis de finnes)
src/lib/innhold.ts      leser og tolker markdown (import.meta.glob ?raw + marked)
src/lib/seo.ts          meta-beskrivelser og schema.org/Dentist (JSON-LD), avledet fra innhold/
src/i18n.ts             ruter (NO/EN) og faste UI-tekster
src/views/*.astro       én mal per side, brukt av begge språk (prop lang)
src/pages/              tynne ruter: / og /en/…
src/styles/global.css   designet: fargevariabler, typografi, komponenter
public/staticwebapp.config.json   Azure: 301 fra gamle URL-er, 404, sikkerhetsheadere
.github/workflows/publiser.yml    bygg + publiser ved push til main, forhåndsvisning på PR
```

Ruter: `/`, `/behandlinger/`, `/om-oss/`, `/priser/`, `/pasientinfo/`, `/kontakt/`, `/personvern/` og `/en/`, `/en/treatments/`, `/en/about/`, `/en/prices/`, `/en/patient-info/`, `/en/contact/`, `/en/privacy/`. Språkbryteren lenker til motsvarende side på det andre språket (`routes` i `src/i18n.ts`).

## Kommandoer

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # må alltid gå grønt før commit
npm run preview
```

Node ≥ 22.23.4 (`.nvmrc`). Astro 7.

## Konvensjoner

- Språk i kode-kommentarer, commit-meldinger og dokumentasjon: norsk.
- Norsk og engelsk innhold endres alltid sammen.
- Design: lys sand-bakgrunn `#F5F3EE`, dyp grønnblå aksent `#1E5B53`, mørk `#15211E`, mint `#9FD0C3`. Overskrifter Bricolage Grotesque, brødtekst Instrument Sans – begge selvhostet via @fontsource. Ingen gradienter eller emoji i designet.
- Personvern: ingen eksterne skript, fonter, iframes eller sporing uten at det avklares først. Siden setter ingen informasjonskapsler. Kart er en lenke, ikke innebygd.
- Tilgjengelighet: ekte `<a>`/`<button>`, synlig fokus, kontrast ≥ 4.5:1, berøringsflater ≥ 44 px, fungerer på mobil (390 px).

## Publisering

Push til `main` → GitHub Actions bygger (`npm ci && npm run build`) og sender `dist/` til Azure Static Web Apps (`skip_app_build: true`). Krever repo-hemmeligheten `AZURE_STATIC_WEB_APPS_API_TOKEN`. Feiler byggingen, blir forrige versjon liggende. Oppsett av Azure og domene: se `README.md`.

## Åpne punkter før lansering

- Personvernerklæring: erstatt `[plassholdere]` i `innhold/*/personvern.md`.
- Presentasjon av Rezarta Salijaj, Elisabeth Wiel og Arnhild Pedersen.
- Bilder av klinikken og portretter.
- Klinikken skal lese gjennom behandlingsbeskrivelser og pasientinfo (skrevet som utkast).
- Avklare om implantatrefusjon skal stå som NAV eller HELFO.
- Domene `luntann.no` i Azure, og hva som skjer med `tannlegenedogd.no`.
- Siden har `noindex` til lansering. Sett `LANSERT = true` i `src/lib/seo.ts` når domenet virker og plassholderne er erstattet.
