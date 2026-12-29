// All portfolio content lives in src/content/*.json and is edited from the admin page (/admin/).
// This file gives that content its types and fills in anything left blank, so a saved edit
// can never break the build or the layout. Components import from here, never from the JSON.

import { icons, type IconName } from './icons'
import awardsJson from './content/awards.json'
import contactJson from './content/contact.json'
import experienceJson from './content/experience.json'
import projectsJson from './content/projects.json'
import resumeJson from './content/resume.json'
import siteJson from './content/site.json'
import toolkitJson from './content/toolkit.json'

type Loose<T> = { [K in keyof T]?: T[K] | null }

const text = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback)
const texts = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '') : []
const rows = <T,>(v: unknown): Loose<T>[] =>
  Array.isArray(v) ? v.filter((x): x is Loose<T> => typeof x === 'object' && x !== null) : []

export type Rung = {
  level: string
  year: string
  company: string
  short: string
  // Extra line under the company, for roles that span more than one entity.
  entity?: string
  role: string
  period: string
  location: string
  logline: string
  points: string[]
  stack: string[]
  award?: string
}

// Ordered from the first job (bottom rung) to the current one (top rung).
// The level number comes from the position, so adding or reordering roles renumbers them.
export const ladder: Rung[] = rows<Rung>(experienceJson).map((r, i) => ({
  level: String(i + 1).padStart(2, '0'),
  year: text(r.year),
  company: text(r.company),
  short: text(r.short) || text(r.company),
  entity: text(r.entity) || undefined,
  role: text(r.role),
  period: text(r.period),
  location: text(r.location),
  logline: text(r.logline),
  points: texts(r.points),
  stack: texts(r.stack),
  award: text(r.award) || undefined,
}))

export type Tool = { name: string; icon: IconName }

const iconName = (v: unknown): IconName => (typeof v === 'string' && v in icons ? (v as IconName) : 'workflow')

export const toolkit: { title: string; items: Tool[] }[] = rows<{ title: string; items: unknown }>(toolkitJson).map(
  (g) => ({
    title: text(g.title),
    items: rows<Tool>(g.items)
      .map((t) => ({ name: text(t.name), icon: iconName(t.icon) }))
      .filter((t) => t.name),
  }),
)

export const projects = rows<{ title: string; tag: string; text: string }>(projectsJson).map((p) => ({
  title: text(p.title),
  tag: text(p.tag),
  text: text(p.text),
}))

export const awards = rows<{ title: string; detail: string }>(awardsJson)
  .map((a) => ({ title: text(a.title), detail: text(a.detail) }))
  .filter((a) => a.title)

const c: Loose<Record<'email' | 'linkedin' | 'github' | 'githubPersonal' | 'formspree', string>> = contactJson
export const contact = {
  email: text(c.email),
  linkedin: text(c.linkedin),
  github: text(c.github),
  githubPersonal: text(c.githubPersonal),
  formspree: text(c.formspree),
}

// The CMS stores the uploaded file as a path from the site root, like "/resume/My_Resume.pdf".
const r: Loose<{ file: string; showDownload: boolean; showRequest: boolean }> = resumeJson
const resumeFile = text(r.file).replace(/^\/+/, '')
export const resume = {
  url: resumeFile ? `${import.meta.env.BASE_URL}${resumeFile}` : '',
  showDownload: r.showDownload !== false && resumeFile !== '',
  showRequest: r.showRequest !== false && contact.formspree !== '',
}

const s = siteJson as {
  hero?: { name?: unknown; status?: unknown; lede?: unknown; stats?: unknown }
  intro?: { tagline?: unknown }
  climb?: { title?: unknown }
  work?: { title?: unknown }
  stack?: { title?: unknown }
  contact?: { title?: unknown; lede?: unknown }
  footer?: { location?: unknown }
}

export const site = {
  hero: {
    name: text(s.hero?.name, 'Joeram Chavez'),
    status: text(s.hero?.status),
    lede: text(s.hero?.lede),
    stats: rows<{ label: string; value: string }>(s.hero?.stats)
      .map((x) => ({ label: text(x.label), value: text(x.value) }))
      .filter((x) => x.label || x.value),
  },
  intro: { tagline: text(s.intro?.tagline) },
  climb: { title: text(s.climb?.title) },
  work: { title: text(s.work?.title) },
  stack: { title: text(s.stack?.title) },
  contact: { title: text(s.contact?.title), lede: text(s.contact?.lede) },
  footer: { location: text(s.footer?.location) },
}
