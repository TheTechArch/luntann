# LUN Tann – nettside

Nettsiden til LUN Tann AS, Tannlegene i Majorstuhuset. Statisk side bygget med [Astro](https://astro.build), på norsk og engelsk, publisert på Azure Static Web Apps.

> **Skal du endre tekst, priser eller åpningstider?** Les [REDIGERING.md](REDIGERING.md). Du trenger ikke lese resten av denne filen.

## Slik henger det sammen

```
innhold/              ← ALT redigerbart innhold (markdown) – det tannlegene endrer
  klinikk.md          ← telefon, e-post, adresse, åpningstider (felles for begge språk)
  no/*.md             ← norske tekster
  en/*.md             ← engelske tekster
public/bilder/        ← bilder (klinikk.jpg, om-oss.jpg, team/<navn>.jpg)
public/staticwebapp.config.json  ← Azure: omdirigeringer, 404, sikkerhetsheadere
src/lib/innhold.ts    ← leser og tolker markdown-filene
src/lib/seo.ts        ← meta-beskrivelser og strukturerte data for søk, hentet fra innhold/
src/i18n.ts           ← adresser (URL-er) og faste knappetekster på begge språk
src/views/            ← sidemaler (én per side, brukt av begge språk)
src/pages/            ← ruter: / og /en/ …
.github/workflows/publiser.yml   ← bygger og publiserer ved hver endring på main
```

**Adresser:**

| Side | Norsk | Engelsk |
|---|---|---|
| Forside | `/` | `/en/` |
| Behandlinger | `/behandlinger/` | `/en/treatments/` |
| Om oss | `/om-oss/` | `/en/about/` |
| Priser | `/priser/` | `/en/prices/` |
| Pasientinfo | `/pasientinfo/` | `/en/patient-info/` |
| Kontakt | `/kontakt/` | `/en/contact/` |
| Personvern | `/personvern/` | `/en/privacy/` |

Gamle adresser fra tannlegenedogd.no (`/prisliste`, `/privatliv-og-cookies`) sendes videre med 301 i `staticwebapp.config.json`. De øvrige gamle adressene er uendret.

### Innholdsformatet

Filene i `innhold/` er vanlig markdown uten frontmatter, slik at de er enkle å redigere i GitHub sin nettleser-editor. `src/lib/innhold.ts` tolker dem etter et fast mønster:

- `# ` = sidetittel, teksten under = ingress
- `## ` = seksjon / gruppe, `### ` = behandling (i `behandlinger.md`)
- `- Etikett: verdi` = listepunkt (priser, åpningstider, verdier, historikk). Det deles på **siste** `": "`.
- `Pris:` / `Rolle:` (eller `Price:` / `Role:`) = felt på en behandling / person
- `<!-- … -->` = hjelpetekst til redaktøren, fjernes før visning

Tolkningen er bevisst tilgivende: en linje som ikke følger mønsteret vises som den er i stedet for å stoppe byggingen.

## Utvikling lokalt

Krever Node 22.23.4 eller nyere (se `.nvmrc`).

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # bygger til dist/
npm run preview   # viser dist/ lokalt
```

## Publisering (Azure Static Web Apps)

Hver push til `main` bygges og publiseres av `.github/workflows/publiser.yml`. Pull requests får en egen forhåndsvisningsadresse som lukkes når PR-en lukkes. Feiler byggingen, publiseres ingenting, og forrige versjon blir liggende.

### Førstegangsoppsett

1. **Opprett en Static Web App** i Azure-portalen:
   - Plan: **Free** holder for denne siden.
   - Deployment source: **Other**. Repoet har allerede sin egen workflow, så Azure skal *ikke* legge inn en ny.
2. Åpne den nye Static Web App-en → **Manage deployment token** → kopier tokenet.
3. I GitHub-repoet: **Settings → Secrets and variables → Actions → New repository secret**
   - Navn: `AZURE_STATIC_WEB_APPS_API_TOKEN`
   - Verdi: tokenet fra steg 2.
4. Kjør workflowen: **Actions → Publiser nettsiden → Run workflow** (eller push til `main`).
5. Siden ligger nå på adressen Azure viser under **Overview → URL** (`*.azurestaticapps.net`).

### Eget domene

1. I Static Web App-en: **Custom domains → Add**, legg til `luntann.no` og `www.luntann.no`, og følg veiviseren for DNS-oppføringene hos domeneleverandøren.
2. Når domenet virker: sjekk at `site` i `astro.config.mjs` og adressen i `public/robots.txt` stemmer.
   Når plassholderne også er erstattet: sett `LANSERT = true` i `src/lib/seo.ts`. Til da har alle sider `noindex`, så søkemotorer ikke tar med den uferdige siden.
3. `tannlegenedogd.no` kan legges til som ekstra domene på samme app. Alle sider har `rel="canonical"` som peker til `luntann.no`.

### Gi tannlegene tilgang

1. Be hver person lage en gratis GitHub-bruker.
2. **Settings → Collaborators → Add people**, med rollen **Write**.
3. Send dem lenken til [REDIGERING.md](REDIGERING.md).

## Før lansering

- [ ] Personvernerklæringen i `innhold/*/personvern.md`: erstatt alle `[plassholdere]`.
- [ ] Presentasjon av Rezarta Salijaj, Elisabeth Wiel og Arnhild Pedersen i `innhold/*/team.md`.
- [ ] Bilder: `public/bilder/klinikk.jpg`, eventuelt `om-oss.jpg` og portretter.
- [ ] Klinikken leser gjennom behandlingsbeskrivelser og pasientinfo.
- [ ] Bekreft om implantater skal stå med refusjon fra **NAV** eller **HELFO**.
- [ ] Eget domene og DNS.
- [ ] Slå på indeksering: `LANSERT = true` i `src/lib/seo.ts`.

## Personvern og tredjeparter

Siden laster ingen eksterne skript, fonter eller sporingsverktøy. Fontene (Bricolage Grotesque og Instrument Sans) ligger på samme server som siden, og koden på siden setter ingen informasjonskapsler. Kartet er en vanlig lenke til Google Maps, ikke en innebygd kartvisning.
