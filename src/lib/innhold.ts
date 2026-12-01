/**
 * Leser markdown-filene i /innhold og gjør dem om til data sidene kan vise.
 * Filene skal kunne redigeres av ikke-tekniske brukere, så tolkningen er
 * bevisst tilgivende: en linje som ikke følger mønsteret blir vist som den er,
 * i stedet for å stoppe byggingen.
 */
import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

export type Lang = 'no' | 'en';

const files = import.meta.glob('/innhold/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function raw(file: string): string {
  const text = files[`/innhold/${file}`];
  if (text === undefined) throw new Error(`Fant ikke filen innhold/${file}`);
  return text.replace(/\r\n/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
}

type Node = { level: number; heading: string; lines: string[]; children: Node[] };

function parse(text: string): Node {
  const root: Node = { level: 0, heading: '', lines: [], children: [] };
  const stack: Node[] = [root];
  for (const line of text.split('\n')) {
    const m = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (m) {
      const node: Node = { level: m[1].length, heading: m[2], lines: [], children: [] };
      while (stack[stack.length - 1].level >= node.level) stack.pop();
      stack[stack.length - 1].children.push(node);
      stack.push(node);
    } else {
      stack[stack.length - 1].lines.push(line);
    }
  }
  return root;
}

/** Markdown (avsnitt, lister, lenker) → HTML. */
export function md(lines: string[] | string): string {
  const text = (Array.isArray(lines) ? lines.join('\n') : lines).trim();
  return text ? (marked.parse(text, { async: false }) as string) : '';
}

/** Markdown på én linje (fet, kursiv, lenker) → HTML. */
export function inline(text: string): string {
  return marked.parseInline(text.trim(), { async: false }) as string;
}

const LIST = /^\s*[-*+]\s+(.*)$/;

/** «- Tittel: verdi» → { label, value }. Deler på siste «: ». */
function items(lines: string[]) {
  return lines
    .map((l) => LIST.exec(l))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => {
      const text = m[1].trim();
      let at = text.lastIndexOf(': ');
      // Tilgi manglende mellomrom («Fredag:08–15»), men ikke del klokkeslett («08:00»).
      if (at === -1) at = text.search(/[^\d\s]:/) === -1 ? -1 : text.search(/[^\d\s]:/) + 1;
      return at === -1
        ? { label: text, value: '' }
        : { label: text.slice(0, at).trim(), value: text.slice(at + 1).replace(/^\s+/, '').trim() };
    });
}

/** Plukker ut linjer som «Pris: …» eller «Rolle: …» (ikke listepunkter). */
function fields(lines: string[], keys: string[]) {
  const found: Record<string, string> = {};
  const rest: string[] = [];
  for (const line of lines) {
    const m = /^([^\-*+\s][^:]{0,30}):\s+(.+)$/.exec(line.trim());
    const key = m?.[1].toLowerCase();
    if (m && key && keys.includes(key) && !(key in found)) found[key] = m[2].trim();
    else rest.push(line);
  }
  return { found, rest };
}

function top(root: Node): Node {
  return root.children.find((c) => c.level === 1) ?? root;
}

// ---------------------------------------------------------------------------

const DAYS_NO = ['mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag', 'søndag'];
const DAY_NAMES: Record<Lang, string[]> = {
  no: ['Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag', 'Søndag'],
  en: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
};

export function isClosed(v: string) {
  return !v || /^(stengt|closed)$/i.test(v.trim());
}

export function klinikk() {
  const root = parse(raw('klinikk.md'));
  const sec = (name: string) =>
    root.children.find((c) => c.heading.toLowerCase().startsWith(name)) ?? { lines: [] as string[] };
  const contact = Object.fromEntries(items(sec('kontakt').lines).map((i) => [i.label.toLowerCase(), i.value]));
  const hourMap = Object.fromEntries(items(sec('åpningstider').lines).map((i) => [i.label.toLowerCase(), i.value]));
  const hours = DAYS_NO.map((d) => hourMap[d] ?? 'Stengt');
  const phone = contact['telefon'] ?? '';
  const digits = phone.replace(/[^\d+]/g, '');
  return {
    phone,
    phoneHref: `tel:${digits.startsWith('+') ? digits : '+47' + digits}`,
    email: contact['e-post'] ?? contact['epost'] ?? '',
    address: contact['adresse'] ?? '',
    hours,
  };
}

/** Åpningstider slått sammen: «Tirsdag–torsdag: 08–16». */
export function hoursGrouped(lang: Lang) {
  const { hours } = klinikk();
  const closed = lang === 'no' ? 'Stengt' : 'Closed';
  const out: { label: string; value: string; days: number[] }[] = [];
  hours.forEach((v, i) => {
    const value = isClosed(v) ? closed : v;
    const last = out[out.length - 1];
    if (last && last.value === value) last.days.push(i);
    else out.push({ label: '', value, days: [i] });
  });
  for (const g of out) {
    const a = DAY_NAMES[lang][g.days[0]];
    const b = DAY_NAMES[lang][g.days[g.days.length - 1]];
    g.label = g.days.length === 1 ? a : `${a}–${b.toLowerCase().replace(/^./, (c) => (lang === 'en' ? c.toUpperCase() : c))}`;
  }
  return out;
}

export function forside(lang: Lang) {
  const h1 = top(parse(raw(`${lang}/forside.md`)));
  const [highlights, about] = h1.children;
  return {
    title: h1.heading,
    lead: md(h1.lines),
    trust: items(highlights?.lines ?? []),
    about: md(about?.lines ?? []),
  };
}

export function behandlinger(lang: Lang) {
  const h1 = top(parse(raw(`${lang}/behandlinger.md`)));
  return {
    title: h1.heading,
    lead: md(h1.lines),
    groups: h1.children.map((g, n) => ({
      id: slug(g.heading),
      num: String(n + 1).padStart(2, '0'),
      title: g.heading,
      intro: md(g.lines),
      items: g.children.map((t) => {
        const { found, rest } = fields(t.lines, ['pris', 'price']);
        return { name: t.heading, price: found.pris ?? found.price ?? '', html: md(rest) };
      }),
    })),
  };
}

export function team(lang: Lang) {
  const root = parse(raw(`${lang}/team.md`));
  const people = root.children.flatMap((c) => (c.level === 1 ? c.children : [c]));
  return people.map((p) => {
    const { found, rest } = fields(p.lines, ['rolle', 'role']);
    const facts = items(rest).map((i) => inline(i.value ? `${i.label}: ${i.value}` : i.label));
    const words = p.heading.split(/\s+/).filter(Boolean);
    return {
      name: p.heading,
      role: found.rolle ?? found.role ?? '',
      facts,
      initials: ((words[0]?.[0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase(),
      photo: image(`team/${slug(p.heading)}`),
    };
  });
}

export function omOss(lang: Lang) {
  const h1 = top(parse(raw(`${lang}/om-oss.md`)));
  const lists = h1.children.filter((c) => items(c.lines).length > 0);
  return {
    title: h1.heading,
    lead: md(h1.lines),
    valuesTitle: lists[0]?.heading ?? '',
    values: items(lists[0]?.lines ?? []),
    historyTitle: lists[1]?.heading ?? '',
    history: items(lists[1]?.lines ?? []),
  };
}

export function priser(lang: Lang) {
  const h1 = top(parse(raw(`${lang}/priser.md`)));
  return {
    title: h1.heading,
    intro: md(h1.lines),
    sections: h1.children.map((s) => ({
      title: s.heading,
      rows: items(s.lines).map((r) => ({ label: inline(r.label), price: r.value })),
      note: md(s.lines.filter((l) => !LIST.test(l))),
    })),
  };
}

/** Sider med vanlige avsnitt: pasientinfo, personvern, kontakt. */
export function side(lang: Lang, name: 'pasientinfo' | 'personvern' | 'kontakt') {
  const h1 = top(parse(raw(`${lang}/${name}.md`)));
  return {
    title: h1.heading,
    lead: md(h1.lines),
    sections: h1.children.map((s) => ({ title: s.heading, html: md(s.lines), items: items(s.lines) })),
  };
}

// ---------------------------------------------------------------------------

export function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'o')
    .replace(/å/g, 'a')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Finner et bilde i public/bilder/<navn>.(jpg|jpeg|png|webp) hvis det finnes. */
export function image(name: string): string | null {
  for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG']) {
    const rel = `bilder/${name}.${ext}`;
    if (fs.existsSync(path.join(process.cwd(), 'public', rel))) return `/${rel}`;
  }
  return null;
}
