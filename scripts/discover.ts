/**
 * Hledá nové podniky v Brně-Lesné a u každého zkusí na jeho webu najít polední menu.
 *
 * Spuštění: npm run discover
 *           npm run discover -- --report discover-report.md   (uloží i Markdown report)
 *
 * Nic nepřidává automaticky – jen hlásí. Podnik pak přidej do src/data/restaurants.ts,
 * nebo ho zařaď mezi nezajímavé do src/data/ignored.ts.
 */
import { appendFile, writeFile } from 'node:fs/promises'
import { ignoredPlaces } from '../src/data/ignored.ts'
import { restaurants } from '../src/data/restaurants.ts'
import {
  LEPSIMENU_DISTRICT_URL,
  lepsimenuCandidates,
  lepsimenuWebsite,
} from './discover/lepsimenu.ts'
import { sameName } from './discover/match.ts'
import { findLunchMenu } from './discover/menu-finder.ts'
import { osmCandidates } from './discover/osm.ts'
import type { Candidate, MenuFinding } from './discover/types.ts'

const reportArg = process.argv.indexOf('--report')
const reportFile = reportArg === -1 ? undefined : process.argv[reportArg + 1]

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; menu-discovery/1.0)',
      // jinak některé weby (např. ala-gastro) přesměrují na anglickou verzi
      'Accept-Language': 'cs-CZ,cs;q=0.9',
    },
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.text()
}

/** Spustí zdroj a místo pádu vrátí chybu do reportu. */
async function collect(label: string, load: () => Promise<Candidate[]>) {
  try {
    const candidates = await load()
    return { label, candidates, status: `✓ ${candidates.length} podniků` }
  } catch (error) {
    return { label, candidates: [], status: `✗ ${String(error)}` }
  }
}

/** Sloučí stejné podniky z různých zdrojů do jednoho záznamu. */
function merge(all: Candidate[]): Candidate[] {
  const merged: Candidate[] = []
  for (const c of all) {
    const same = merged.find((m) => sameName(m.name, c.name))
    if (!same) {
      merged.push({ ...c, sources: [...c.sources], links: [...c.links] })
      continue
    }
    same.address ??= c.address
    same.website ??= c.website
    same.lepsimenuSlug ??= c.lepsimenuSlug
    same.sources.push(...c.sources)
    same.links.push(...c.links)
  }
  return merged
}

const knownNames = [
  ...restaurants.map((r) => r.name),
  ...ignoredPlaces.map((p) => p.name),
]
const knownSlugs = new Set(
  restaurants.flatMap((r) =>
    r.source.type === 'lepsimenu' ? [r.source.slug] : [],
  ),
)
const isKnown = (c: Candidate) =>
  (c.lepsimenuSlug !== undefined && knownSlugs.has(c.lepsimenuSlug)) ||
  knownNames.some((name) => sameName(name, c.name))

console.log('Hledám podniky v Lesné…')
const sources = await Promise.all([
  collect('Lepší Menu', () => lepsimenuCandidates(fetchText)),
  collect('OpenStreetMap', osmCandidates),
])
for (const s of sources) console.log(`  ${s.label}: ${s.status}`)

const newOnes = merge(sources.flatMap((s) => s.candidates)).filter(
  (c) => !isKnown(c),
)
console.log(`Nových kandidátů: ${newOnes.length}`)

// U každého nového podniku najdi web a na něm polední menu (po 4 najednou).
const findings = new Map<Candidate, MenuFinding | string>()
for (let i = 0; i < newOnes.length; i += 4) {
  await Promise.all(
    newOnes.slice(i, i + 4).map(async (c) => {
      try {
        c.website ??= await lepsimenuWebsite(c, fetchText)
        if (c.website)
          findings.set(c, await findLunchMenu(c.website, fetchText))
      } catch (error) {
        findings.set(c, `web nejde načíst (${String(error)})`)
      }
      console.log(`  prohledáno: ${c.name}`)
    }),
  )
}

// ---- Report ----

const line = (c: Candidate, extra = '') => {
  const parts = [`**${c.name}**`]
  if (c.address) parts.push(c.address)
  if (c.website) parts.push(`[web](${c.website})`)
  parts.push(
    `zdroj: ${c.links.map((l, i) => `[${c.sources[i] ?? 'odkaz'}](${l})`).join(', ')}`,
  )
  return `- ${parts.join(' · ')}${extra}`
}

const withMenu = newOnes.filter((c) => {
  const f = findings.get(c)
  return typeof f === 'object' && f.found
})
const withWeb = newOnes.filter((c) => c.website && !withMenu.includes(c))
const withoutWeb = newOnes.filter((c) => !c.website)

const report = [
  `# Nové podniky v Lesné – ${new Date().toLocaleDateString('cs-CZ')}`,
  '',
  `Zdroje: ${sources.map((s) => `${s.label} ${s.status}`).join(' · ')}`,
  `Prohledáno: [Lepší Menu – Lesná](${LEPSIMENU_DISTRICT_URL}), OpenStreetMap (katastr Lesná).`,
  '',
  `## 🍽️ Mají polední menu na webu (${withMenu.length})`,
  ...withMenu.map((c) => {
    const f = findings.get(c) as MenuFinding
    return line(
      c,
      `\n  - menu: ${f.url} — formát: **${f.format}** (${f.evidence})` +
        (f.confidence === 'ověř ručně' ? ' · ⚠️ ověř ručně' : ''),
    )
  }),
  '',
  `## 🌐 Mají web, menu nenalezeno (${withWeb.length})`,
  ...withWeb.map((c) => {
    const f = findings.get(c)
    return line(
      c,
      typeof f === 'string'
        ? `\n  - ${f}`
        : f
          ? `\n  - ${f.format}; ${f.evidence}`
          : '',
    )
  }),
  '',
  `## ❔ Bez webu (${withoutWeb.length})`,
  ...withoutWeb.map((c) => line(c)),
  '',
  '---',
  'Přidat podnik: řádek do `src/data/restaurants.ts` · Nezajímavý podnik: řádek do `src/data/ignored.ts`',
].join('\n')

console.log(`\n${report}`)
if (reportFile) await writeFile(reportFile, `${report}\n`)

// Pro GitHub Actions: kolik nových podniků našel (workflow podle toho založí issue).
if (process.env.GITHUB_OUTPUT) {
  await appendFile(process.env.GITHUB_OUTPUT, `new_count=${newOnes.length}\n`)
}
