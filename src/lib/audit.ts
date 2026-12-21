import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
  Field,
  GlobalAfterChangeHook,
  GlobalConfig,
  PayloadRequest,
} from 'payload'

/**
 * Log aktivitas admin: setiap buat, ubah, dan hapus oleh pengurus yang login dicatat ke koleksi admin-logs,
 * berikut kolom apa saja yang berubah. Perubahan dari pengunjung (formulir situs) dan skrip seed tidak dicatat
 * karena tidak membawa user. Dipasang ke semua koleksi dan global lewat withAudit() di payload.config.ts.
 */
export const AUDIT_SLUG = 'admin-logs'

/** Kolom yang tidak perlu dilaporkan sebagai perubahan. */
const IGNORED = new Set(['updatedAt', 'createdAt', 'history', 'hash', 'salt', 'sessions', 'resetPasswordToken', 'resetPasswordExpiration', 'loginAttempts', 'lockUntil', '_status'])

/** Kolom yang nilai lama dan barunya ikut dicatat. Pemberian role menentukan siapa yang bisa membuka data sensitif. */
const DETAILED = new Set(['roles'])
const plain = (v: unknown) => (Array.isArray(v) ? v.join(', ') : String(v ?? '-')) || '-'

type Labeled = { name: string; label: string }

/** Nama dan label kolom tingkat atas, termasuk yang ada di dalam row/collapsible/tabs tanpa nama. */
function topFields(fields: Field[]): Labeled[] {
  const out: Labeled[] = []
  for (const f of fields) {
    if ('name' in f && f.name) {
      const label = 'label' in f && typeof f.label === 'string' ? f.label : f.name
      out.push({ name: f.name, label })
    } else if ('fields' in f && Array.isArray(f.fields)) {
      out.push(...topFields(f.fields))
    } else if (f.type === 'tabs') {
      for (const t of f.tabs) out.push(...topFields(t.fields))
    }
  }
  return out
}

/** Bandingkan nilai apa adanya, tetapi dokumen relasi yang ter-populate cukup dibandingkan id-nya. */
const norm = (v: unknown) => JSON.stringify(v ?? null, (_k, x) => (x && typeof x === 'object' && 'id' in x && 'createdAt' in x ? x.id : x))

function changedLabels(fields: Labeled[], doc: Record<string, unknown>, prev: Record<string, unknown> | undefined) {
  if (!prev) return []
  return fields.filter((f) => !IGNORED.has(f.name) && norm(doc[f.name]) !== norm(prev[f.name])).map((f) => (DETAILED.has(f.name) ? `${f.label}: ${plain(prev[f.name])} → ${plain(doc[f.name])}` : f.label))
}

const labelOf = (l: unknown, fallback: string) => (typeof l === 'string' ? l : l && typeof l === 'object' ? (Object.values(l)[0] as string) : fallback)

type Entry = {
  action: 'buat' | 'ubah' | 'hapus' | 'masuk'
  entity: string
  entityLabel: string
  docId?: string
  title?: string
  changes?: string[]
}

type Actor = { id: number; email?: string; name?: string | null }

export async function writeLog(req: PayloadRequest, e: Entry, actor?: Actor) {
  const user = (actor ?? req.user) as Actor | null
  if (!user || req.context?.skipAudit) return
  try {
    await req.payload.create({
      collection: AUDIT_SLUG as 'admin-logs',
      data: {
        user: user.id,
        userLabel: user.name || user.email || `#${user.id}`,
        action: e.action,
        entity: e.entity,
        entityLabel: e.entityLabel,
        docId: e.docId,
        title: e.title?.slice(0, 200),
        changes: e.changes?.length ? e.changes.join(', ') : undefined,
      },
      overrideAccess: true,
      req,
      context: { skipAudit: true },
    })
  } catch (err) {
    // Log gagal tidak boleh membatalkan simpanan pengurus.
    req.payload.logger.error({ err, msg: 'Gagal menulis log aktivitas admin' })
  }
}

const titleOf = (doc: Record<string, unknown>, useAsTitle?: string) => {
  const v = useAsTitle ? doc[useAsTitle] : undefined
  return typeof v === 'string' || typeof v === 'number' ? String(v) : `#${doc.id}`
}

export function withAudit(c: CollectionConfig): CollectionConfig {
  if (c.slug === AUDIT_SLUG) return c
  const fields = topFields(c.fields)
  const entityLabel = labelOf(c.labels?.singular, c.slug)
  const afterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
    const changes = operation === 'update' ? changedLabels(fields, doc, previousDoc) : []
    // Simpan tanpa perubahan apa pun (mis. menekan Simpan dua kali) tidak perlu dicatat.
    if (operation === 'update' && changes.length === 0) return doc
    await writeLog(req, {
      action: operation === 'create' ? 'buat' : 'ubah',
      entity: c.slug,
      entityLabel,
      docId: String(doc.id),
      title: titleOf(doc, c.admin?.useAsTitle),
      changes,
    })
    return doc
  }
  const afterDelete: CollectionAfterDeleteHook = async ({ doc, id, req }) => {
    await writeLog(req, { action: 'hapus', entity: c.slug, entityLabel, docId: String(id), title: titleOf(doc, c.admin?.useAsTitle) })
  }
  const hooks = c.hooks ?? {}
  const withLogin =
    c.auth
      ? {
          afterLogin: [
            ...(hooks.afterLogin ?? []),
            async ({ req, user }: { req: PayloadRequest; user: Actor }) => {
              await writeLog(req, { action: 'masuk', entity: c.slug, entityLabel: 'Masuk admin', docId: String(user.id), title: user.email }, user)
            },
          ],
        }
      : {}
  return {
    ...c,
    hooks: {
      ...hooks,
      afterChange: [...(hooks.afterChange ?? []), afterChange],
      afterDelete: [...(hooks.afterDelete ?? []), afterDelete],
      ...withLogin,
    },
  }
}

export function withGlobalAudit(g: GlobalConfig): GlobalConfig {
  const fields = topFields(g.fields)
  const entityLabel = labelOf(g.label, g.slug)
  const afterChange: GlobalAfterChangeHook = async ({ doc, previousDoc, req }) => {
    const changes = changedLabels(fields, doc, previousDoc)
    if (changes.length === 0) return doc
    await writeLog(req, { action: 'ubah', entity: g.slug, entityLabel, title: entityLabel, changes })
    return doc
  }
  return { ...g, hooks: { ...g.hooks, afterChange: [...(g.hooks?.afterChange ?? []), afterChange] } }
}
