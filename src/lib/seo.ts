/**
 * Søkemotor- og KI-vennlige data: meta-beskrivelser og strukturerte data
 * (schema.org/Dentist). Alt hentes fra innhold/, så tannlegene ikke trenger
 * å vedlikeholde noe ekstra. Tolkningen er tilgivende: det som ikke lar seg
 * tolke, utelates i stedet for å stoppe byggingen.
 */
import { behandlinger, image, isClosed, klinikk, team, type Lang } from './innhold';

/**
 * Før lansering skal ikke søkemotorer indeksere siden (plassholdere, midlertidig
 * azurestaticapps.net-adresse). Sett til true når luntann.no er koblet og
 * plassholderne er erstattet – da fjernes noindex fra alle sider.
 */
export const LANSERT = false;

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function tekst(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** Standardbeskrivelse av klinikken, brukt alene eller som tillegg til en kort ingress. */
export function standardBeskrivelse(lang: Lang): string {
  const { phone } = klinikk();
  return lang === 'no'
    ? `LUN Tann – tannlegepraksis i Majorstuhuset, Oslo. Akuttbehandling i åpningstiden. Ring ${phone}.`
    : `LUN Tann – a dental practice in Majorstuhuset, Oslo. Emergency treatment during opening hours. Call +47 ${phone}.`;
}

/**
 * Meta-beskrivelse fra sidens ingress (første avsnitt). Er ingressen kort,
 * legges standardbeskrivelsen til, så søkeresultatet sier hvem og hvor.
 */
export function beskrivelse(lang: Lang, html: string): string {
  const first = /<p>([\s\S]*?)<\/p>/.exec(html)?.[1] ?? html;
  let s = tekst(first);
  if (!s) return standardBeskrivelse(lang);
  if (s.length < 110) {
    const { phone } = klinikk();
    s += lang === 'no'
      ? ` LUN Tann, tannlege i Majorstuhuset, Oslo. Ring ${phone}.`
      : ` LUN Tann, dentist in Majorstuhuset, Oslo. Call +47 ${phone}.`;
  }
  if (s.length > 160) s = s.slice(0, 157).replace(/\s+\S*$/, '') + '…';
  return s;
}

function tid(t: string): string {
  const [h, m = '00'] = t.split(/[:.]/);
  return `${h.padStart(2, '0')}:${m}`;
}

/** Strukturerte data om klinikken (JSON-LD) for søkemotorer og KI-assistenter. */
export function klinikkSchema(lang: Lang, site: URL, homePath: string) {
  const k = klinikk();
  const home = new URL(homePath, site).href;

  // «Kirkeveien 64A, 0364 Oslo» → gate, postnummer, sted.
  const at = k.address.lastIndexOf(',');
  const post = at > -1 ? /^(\d{4})\s+(.+)$/.exec(k.address.slice(at + 1).trim()) : null;
  const address = post
    ? { streetAddress: k.address.slice(0, at).trim(), postalCode: post[1], addressLocality: post[2] }
    : { streetAddress: k.address };

  // «08–16» → opens 08:00, closes 16:00. Dager med lik åpningstid slås sammen.
  const hours: { '@type': string; dayOfWeek: string[]; opens: string; closes: string }[] = [];
  k.hours.forEach((v, i) => {
    if (isClosed(v)) return;
    const m = /^(\d{1,2}(?:[:.]\d{2})?)\s*[–—-]\s*(\d{1,2}(?:[:.]\d{2})?)$/.exec(v.trim());
    if (!m) return;
    const opens = tid(m[1]);
    const closes = tid(m[2]);
    const same = hours.find((h) => h.opens === opens && h.closes === closes);
    if (same) same.dayOfWeek.push(DAYS[i]);
    else hours.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: [DAYS[i]], opens, closes });
  });

  const photo = image('klinikk');
  const people = team(lang).filter((p) => p.name && !p.name.includes('['));
  const treatments = behandlinger(lang).groups.flatMap((g) => g.items.map((i) => i.name));

  return {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    '@id': new URL('/#klinikk', site).href,
    name: 'LUN Tann',
    legalName: 'LUN Tann AS',
    alternateName: lang === 'no' ? 'Tannlegene i Majorstuhuset' : 'The dentists in Majorstuhuset',
    url: home,
    ...(k.phone && { telephone: k.phoneHref.replace(/^tel:/, '') }),
    ...(k.email && { email: k.email }),
    address: { '@type': 'PostalAddress', ...address, addressCountry: 'NO' },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(k.address)}`,
    ...(hours.length && { openingHoursSpecification: hours }),
    ...(photo && { image: new URL(photo, site).href }),
    availableLanguage: ['nb', 'en'],
    ...(treatments.length && { knowsAbout: treatments }),
    ...(people.length && {
      employee: people.map((p) => ({ '@type': 'Person', name: p.name, ...(p.role && { jobTitle: p.role }) })),
    }),
  };
}
