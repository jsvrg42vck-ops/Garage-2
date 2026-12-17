import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import {
  Award,
  CalendarDays,
  FileText,
  ImagePlus,
  Layout,
  LogOut,
  MessageSquare,
  Package,
  Pencil,
  Pin,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  Star,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import {
  AVAILABILITIES,
  AVAILABILITY_META,
  BRANDS,
  DEFAULT_LEAD_TIME,
  MODEL_GROUPS,
  PART_TYPES,
  type Availability,
  type Brand,
  type ModelGroup,
  type Part,
  type PartType,
} from '../data/constants'
import { useParts } from '../context/PartsContext'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { compressImage } from '../lib/image'
import {
  adminUpdateProfile,
  createReply,
  deleteBooking,
  deleteInvoice,
  deleteReply,
  deleteReview,
  deleteTopic,
  deleteVehicleRecord,
  fetchBookings,
  fetchInvoices,
  fetchProfiles,
  fetchPromo,
  fetchReplies,
  fetchReviews,
  fetchTopics,
  fetchVehicleRecords,
  savePromo,
  updateTopic,
  type BookingPayload,
  type ForumReply,
  type ForumTopic,
  type Invoice,
  type Profile,
  type Promo,
  type Review,
  type VehicleRecord,
} from '../lib/api'
import { GARAGE } from '../data/constants'

type TabId =
  | 'catalogue'
  | 'promo'
  | 'avis'
  | 'rdv'
  | 'forum'
  | 'membres'
  | 'facturation'
  | 'apparence'

const TABS: { id: TabId; label: string; icon: typeof Package }[] = [
  { id: 'catalogue', label: 'Catalogue Pièces', icon: Package },
  { id: 'promo', label: 'Promotion', icon: Tag },
  { id: 'avis', label: 'Modération Avis', icon: Star },
  { id: 'rdv', label: 'Demandes RDV', icon: CalendarDays },
  { id: 'forum', label: 'Modération Forum', icon: MessageSquare },
  { id: 'membres', label: 'Membres', icon: Users },
  { id: 'facturation', label: 'Atelier & Facturation', icon: FileText },
  { id: 'apparence', label: 'Apparence & Textes du Site', icon: Layout },
]

const eur = (n: number) => `${n.toFixed(2).replace('.', ',')} €`

function LoginScreen({ onLogin }: { onLogin: (user: string, pass: string) => boolean }) {
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [error, setError] = useState('')

  const submit = (e: ChangeEvent<HTMLFormElement> | React.FormEvent) => {
    e.preventDefault()
    if (!onLogin(user, pass)) setError('Identifiants incorrects.')
  }

  return (
    <section className="section-tight">
      <div className="container" style={{ maxWidth: 460 }}>
        <form className="admin-form-card" onSubmit={submit}>
          <h2 style={{ fontSize: 26, marginBottom: 8 }}>Espace Admin</h2>
          <p style={{ fontSize: 16.5, color: 'var(--muted)', marginBottom: 22 }}>
            Réservé à l’équipe du garage.
          </p>
          <div className="field">
            <label htmlFor="ad-user">Identifiant</label>
            <input id="ad-user" value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" />
          </div>
          <div className="field">
            <label htmlFor="ad-pass">Mot de passe</label>
            <input id="ad-pass" type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" />
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button type="submit" className="btn btn-primary btn-block">Se connecter</button>
        </form>
      </div>
    </section>
  )
}

// =====================================================================
// Onglet Catalogue
// =====================================================================

const EMPTY_PART: Part = {
  id: '',
  title: '',
  brand: 'Porsche',
  type: 'Vente simple',
  model: 'Porsche 911',
  price: null,
  availability: 'en-stock',
  reference: '',
  description: '',
  compat: '',
  leadTime: DEFAULT_LEAD_TIME,
  image: '',
}

function CatalogueTab() {
  const { parts, persistPart, removePart } = useParts()
  const [draft, setDraft] = useState<Part | null>(null)
  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const startNew = () => setDraft({ ...EMPTY_PART, id: `part-${Date.now()}` })
  const startEdit = (p: Part) => setDraft({ ...p })

  const onPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !draft) return
    try {
      setDraft({ ...draft, image: await compressImage(file) })
    } catch {
      setFlash('Photo illisible, essayez un autre fichier.')
    }
  }

  const save = async () => {
    if (!draft || saving) return
    if (!draft.title.trim()) {
      setFlash('Le titre est obligatoire.')
      return
    }
    setSaving(true)
    try {
      const ref =
        draft.reference.trim() ||
        `GAR-${draft.brand.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`
      await persistPart({
        ...draft,
        title: draft.title.trim(),
        reference: ref,
        leadTime: draft.leadTime.trim() || DEFAULT_LEAD_TIME,
        image:
          draft.image ||
          'https://images.pexels.com/photos/8985664/pexels-photo-8985664.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      })
      setDraft(null)
      setFlash('Pièce enregistrée : la boutique est à jour.')
      window.setTimeout(() => setFlash(''), 4000)
    } catch {
      setFlash('Enregistrement impossible pour le moment.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="admin-tab-head">
        <h2>Catalogue Pièces ({parts.length})</h2>
        <button type="button" className="btn btn-primary btn-sm" onClick={startNew}>
          <Plus size={17} /> Ajouter une pièce
        </button>
      </div>
      {flash && <div className="success-box">{flash}</div>}

      {draft && (
        <form
          className="admin-form-card"
          onSubmit={(e) => {
            e.preventDefault()
            void save()
          }}
        >
          <div className="admin-tab-head">
            <h3>{draft.id && parts.some((p) => p.id === draft.id) ? 'Modifier la pièce' : 'Nouvelle pièce'}</h3>
            <button type="button" className="icon-btn" aria-label="Annuler" onClick={() => setDraft(null)}>
              <X size={18} />
            </button>
          </div>

          <div className="field">
            <label htmlFor="pc-titre">Titre *</label>
            <input id="pc-titre" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="pc-marque">Marque</label>
              <select id="pc-marque" value={draft.brand} onChange={(e) => setDraft({ ...draft, brand: e.target.value as Brand })}>
                {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="pc-type">Type</label>
              <select id="pc-type" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as PartType })}>
                {PART_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="pc-modele">Modèle</label>
              <select id="pc-modele" value={draft.model} onChange={(e) => setDraft({ ...draft, model: e.target.value as ModelGroup })}>
                {MODEL_GROUPS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="pc-dispo">Disponibilité</label>
              <select id="pc-dispo" value={draft.availability} onChange={(e) => setDraft({ ...draft, availability: e.target.value as Availability })}>
                {AVAILABILITIES.map((a) => <option key={a} value={a}>{AVAILABILITY_META[a].label}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label htmlFor="pc-prix">Prix (€) — vide = Prix sur demande</label>
              <input
                id="pc-prix"
                inputMode="decimal"
                value={draft.price === null ? '' : String(draft.price)}
                onChange={(e) => {
                  const raw = e.target.value.replace(',', '.').trim()
                  setDraft({ ...draft, price: raw === '' ? null : Number(raw) })
                }}
                placeholder="Ex. : 249,90"
              />
            </div>
            <div className="field">
              <label htmlFor="pc-ref">Référence / OEM</label>
              <input id="pc-ref" value={draft.reference} onChange={(e) => setDraft({ ...draft, reference: e.target.value })} placeholder="Générée si vide" />
            </div>
          </div>

          <div className="field">
            <label htmlFor="pc-delai">Délai estimé</label>
            <input id="pc-delai" value={draft.leadTime} onChange={(e) => setDraft({ ...draft, leadTime: e.target.value })} placeholder={DEFAULT_LEAD_TIME} />
          </div>

          <div className="field">
            <label htmlFor="pc-compat">Compatibilité & État</label>
            <input id="pc-compat" value={draft.compat} onChange={(e) => setDraft({ ...draft, compat: e.target.value })} placeholder="Ex. : 911 type 996/997 — Pièce neuve" />
          </div>

          <div className="field">
            <label htmlFor="pc-desc">Description</label>
            <textarea id="pc-desc" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} style={{ minHeight: 80 }} />
          </div>

          <div className="field">
            <label>Photo (compression automatique)</label>
            <div className={draft.image ? 'photo-drop has-img' : 'photo-drop'} onClick={() => fileRef.current?.click()} role="button" tabIndex={0}>
              {draft.image ? (
                <img src={draft.image} alt="Aperçu" />
              ) : (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <ImagePlus size={18} /> Importer une photo
                </span>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onPhoto} />
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={18} /> {saving ? 'Enregistrement…' : 'Enregistrer la pièce'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => setDraft(null)}>Annuler</button>
          </div>
        </form>
      )}

      {parts.length === 0 ? (
        <div className="empty-box">Aucune pièce au catalogue. Ajoutez la première.</div>
      ) : (
        <div className="admin-list">
          {parts.map((p) => (
            <div className="admin-part-row" key={p.id}>
              <img src={p.image} alt="" loading="lazy" />
              <div className="admin-part-info">
                <strong>{p.title}</strong>
                <span>
                  {p.model} — {AVAILABILITY_META[p.availability].label} —{' '}
                  {p.price === null ? 'Prix sur demande' : eur(p.price)} — Réf. {p.reference}
                </span>
              </div>
              <div className="admin-row-actions">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(p)}>
                  <Pencil size={15} /> Modifier
                </button>
                <button
                  type="button"
                  className="btn-delete"
                  aria-label={`Supprimer ${p.title}`}
                  onClick={() => {
                    if (window.confirm(`Supprimer « ${p.title} » du catalogue ?`)) {
                      void removePart(p.id)
                    }
                  }}
                >
                  <Trash2 size={16} /> Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// =====================================================================
// Onglet Promotion
// =====================================================================

function PromoTab() {
  const [promo, setPromo] = useState<Promo>({ text: '', percent: null })
  const [flash, setFlash] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchPromo().then(setPromo).catch(() => setPromo({ text: '', percent: null }))
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      await savePromo(promo)
      setFlash('Promotion enregistrée : elle s’affiche sur l’accueil et la boutique.')
    } catch {
      setFlash('Enregistrement impossible pour le moment.')
    } finally {
      setSaving(false)
      window.setTimeout(() => setFlash(''), 4000)
    }
  }

  return (
    <div style={{ maxWidth: 620 }}>
      <div className="admin-tab-head">
        <h2>Bandeau promotionnel</h2>
      </div>
      <form
        className="admin-form-card"
        onSubmit={(e) => {
          e.preventDefault()
          void save()
        }}
      >
        <div className="field">
          <label htmlFor="pr-texte">Texte du bandeau (vide = masqué)</label>
          <input
            id="pr-texte"
            value={promo.text}
            onChange={(e) => setPromo({ ...promo, text: e.target.value })}
            placeholder="Ex. : Préparation hiver : -15 % sur l’entretien complet"
          />
        </div>
        <div className="field">
          <label htmlFor="pr-pct">Remise associée en % (facultatif)</label>
          <input
            id="pr-pct"
            inputMode="numeric"
            value={promo.percent === null ? '' : String(promo.percent)}
            onChange={(e) => {
              const raw = e.target.value.trim()
              setPromo({ ...promo, percent: raw === '' ? null : Number(raw) })
            }}
            placeholder="Ex. : 15"
          />
        </div>
        {flash && <div className="success-box">{flash}</div>}
        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={18} /> {saving ? 'Enregistrement…' : 'Enregistrer la promotion'}
        </button>
      </form>
      <p className="drawer-note" style={{ marginTop: 16 }}>
        Les codes PORSCHE10 (-10 %) et FIDELITE15 (-15 %) restent actifs dans le panier.
      </p>
    </div>
  )
}

// =====================================================================
// Onglet Modération Avis
// =====================================================================

function AvisTab() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetchReviews()
      .then((r) => setReviews([...r.approved, ...r.pending]))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const toggle = async (r: Review) => {
    await setReviewApprovalSafe(r.id, !r.approved)
    load()
  }

  return (
    <div>
      <div className="admin-tab-head">
        <h2>Avis clients ({reviews.length})</h2>
      </div>
      {loading ? (
        <div className="empty-box">Chargement…</div>
      ) : reviews.length === 0 ? (
        <div className="empty-box">Aucun avis pour le moment.</div>
      ) : (
        <div className="admin-list">
          {reviews.map((r) => (
            <div className="admin-part-row" key={r.id}>
              <div className="admin-part-info">
                <strong>{r.author} — {'★'.repeat(r.rating)}</strong>
                <span>
                  {r.vehicle || 'Véhicule non précisé'} —{' '}
                  {r.approved ? 'Publié' : 'En attente de validation'}
                </span>
              </div>
              <div className="admin-row-actions">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => void toggle(r)}>
                  {r.approved ? 'Masquer' : 'Approuver'}
                </button>
                <button
                  type="button"
                  className="btn-delete"
                  onClick={() => {
                    if (window.confirm('Supprimer cet avis ?')) void deleteReview(r.id).then(load)
                  }}
                >
                  <Trash2 size={16} /> Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

async function setReviewApprovalSafe(id: string, approved: boolean) {
  const { setReviewApproval } = await import('../lib/api')
  await setReviewApproval(id, approved)
}

// =====================================================================
// Onglet Demandes RDV
// =====================================================================

function RdvTab() {
  const [bookings, setBookings] = useState<BookingPayload[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetchBookings()
      .then(setBookings)
      .catch(() => setBookings([]))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  return (
    <div>
      <div className="admin-tab-head">
        <h2>Demandes de rendez-vous ({bookings.length})</h2>
      </div>
      {loading ? (
        <div className="empty-box">Chargement…</div>
      ) : bookings.length === 0 ? (
        <div className="empty-box">Aucune demande reçue pour le moment.</div>
      ) : (
        <div className="admin-list">
          {bookings.map((b) => (
            <div className="admin-part-row" key={String(b._id)}>
              <div className="admin-part-info">
                <strong>
                  {String(b.nom ?? b.name ?? 'Client')} — {String(b.marque ?? '')} {String(b.modele ?? '')}
                </strong>
                <span>
                  {Object.entries(b)
                    .filter(([k, v]) => !k.startsWith('_') && typeof v === 'string' && v && k !== 'nom' && k !== 'name' && k !== 'marque' && k !== 'modele')
                    .map(([k, v]) => `${k} : ${v}`)
                    .join(' — ')}
                </span>
              </div>
              <button
                type="button"
                className="btn-delete"
                onClick={() => {
                  if (window.confirm('Supprimer cette demande ?')) void deleteBooking(String(b._id)).then(load)
                }}
              >
                <Trash2 size={16} /> Supprimer
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// =====================================================================
// Onglet Modération Forum
// =====================================================================

function ForumTab() {
  const [topics, setTopics] = useState<ForumTopic[]>([])
  const [replies, setReplies] = useState<ForumReply[]>([])
  const [loading, setLoading] = useState(true)
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({})

  const load = () => {
    fetchTopics()
      .then((t) => {
        setTopics(t)
        return fetchReplies(t.map((x) => x.id))
      })
      .then(setReplies)
      .catch(() => setTopics([]))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const sendOfficial = async (topicId: string) => {
    const message = (replyDraft[topicId] ?? '').trim()
    if (!message) return
    await createReply({
      topic_id: topicId,
      message,
      author_pseudo: 'Garage Auto Racing',
      author_id: null,
      is_official: true,
    })
    setReplyDraft((d) => ({ ...d, [topicId]: '' }))
    load()
  }

  return (
    <div>
      <div className="admin-tab-head">
        <h2>Sujets du forum ({topics.length})</h2>
      </div>
      {loading ? (
        <div className="empty-box">Chargement…</div>
      ) : topics.length === 0 ? (
        <div className="empty-box">Aucun sujet.</div>
      ) : (
        <div className="admin-forum-list">
          {topics.map((t) => {
            const tReplies = replies.filter((r) => r.topic_id === t.id)
            return (
              <div className="admin-forum-card" key={t.id}>
                <div className="admin-forum-head">
                  <div>
                    <span className="topic-cat">{t.category}</span>
                    <strong>{t.title}</strong>
                    <small>par {t.author_pseudo} — {tReplies.length} réponse(s)</small>
                  </div>
                  <div className="admin-row-actions">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => void updateTopic(t.id, { pinned: !t.pinned }).then(load)}>
                      <Pin size={15} /> {t.pinned ? 'Désépingler' : 'Épingler'}
                    </button>
                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => {
                        if (window.confirm('Supprimer ce sujet et ses réponses ?')) void deleteTopic(t.id).then(load)
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="admin-forum-msg">{t.message}</p>
                {tReplies.map((r) => (
                  <div className="admin-forum-reply" key={r.id}>
                    <span>
                      <strong>{r.author_pseudo}</strong>
                      {r.is_official ? ' — Réponse officielle' : ''} : {r.message}
                    </span>
                    <button
                      type="button"
                      className="btn-delete"
                      aria-label="Supprimer la réponse"
                      onClick={() => {
                        if (window.confirm('Supprimer cette réponse ?')) void deleteReply(r.id).then(load)
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
                <div className="admin-official-reply">
                  <input
                    placeholder="Répondre en tant que Garage Auto Racing (badge officiel)…"
                    value={replyDraft[t.id] ?? ''}
                    onChange={(e) => setReplyDraft((d) => ({ ...d, [t.id]: e.target.value }))}
                  />
                  <button type="button" className="btn btn-dark btn-sm" onClick={() => void sendOfficial(t.id)}>
                    Publier
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// =====================================================================
// Onglet Membres
// =====================================================================

function MembresTab() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetchProfiles()
      .then(setProfiles)
      .catch(() => setProfiles([]))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  return (
    <div>
      <div className="admin-tab-head">
        <h2>Membres du forum ({profiles.length})</h2>
      </div>
      {loading ? (
        <div className="empty-box">Chargement…</div>
      ) : profiles.length === 0 ? (
        <div className="empty-box">Aucun membre inscrit.</div>
      ) : (
        <div className="admin-list">
          {profiles.map((p) => (
            <div className="admin-part-row" key={p.id}>
              {p.avatar ? (
                <img src={p.avatar} alt="" className="avatar" />
              ) : (
                <span className="avatar placeholder"><Award size={22} /></span>
              )}
              <div className="admin-part-info">
                <strong>{p.pseudo}</strong>
                <span>
                  {p.cars || 'Aucune voiture déclarée'}
                  {p.special_rank ? ` — Grade spécial : ${p.special_rank}` : ''}
                  {p.banned ? ' — Compte suspendu' : ''}
                </span>
              </div>
              <div className="admin-row-actions">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    const rank = window.prompt('Grade spécial (vide pour retirer) :', p.special_rank ?? '')
                    if (rank !== null) void adminUpdateProfile(p.id, { special_rank: rank.trim() || null }).then(load)
                  }}
                >
                  <Award size={15} /> Grade spécial
                </button>
                <button
                  type="button"
                  className={p.banned ? 'btn btn-outline btn-sm' : 'btn-delete'}
                  onClick={() => void adminUpdateProfile(p.id, { banned: !p.banned }).then(load)}
                >
                  <ShieldAlert size={15} /> {p.banned ? 'Réactiver' : 'Suspendre'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// =====================================================================
// Onglet Atelier & Facturation
// =====================================================================

const INVOICE_ITEMS_HEADER = ['Quantité', 'Désignation', 'P.U. H.T', 'Prix après remise 25 %', 'P. Total H.T']

function InvoiceDocument({ invoice }: { invoice: Invoice }) {
  const ht = invoice.items.reduce((s, i) => s + i.qty * i.unitPrice, 0)
  const afterDiscount = ht * (1 - invoice.discount_percent / 100)
  const tva = afterDiscount * 0.2
  const ttc = afterDiscount + tva
  const reste = ttc - invoice.deposit

  return (
    <div className="invoice-doc">
      <header className="invoice-head">
        <div>
          <h3>Garage Auto Racing</h3>
          <p>R. Bertaiola — SIREN 323 615 344</p>
          <p>{GARAGE.address}</p>
          <p>Tél {GARAGE.phones[0]}</p>
        </div>
        <div className="invoice-meta">
          <p><strong>{invoice.type === 'facture' ? 'FACTURE' : 'DEVIS'} N° {invoice.number}</strong></p>
          <p>Date : {new Date(invoice.created_at ?? Date.now()).toLocaleDateString('fr-FR')}</p>
          <p>Client : {invoice.customer_name}</p>
          {invoice.customer_phone && <p>Tél : {invoice.customer_phone}</p>}
          {invoice.plate && <p>Immatriculation : {invoice.plate}</p>}
        </div>
      </header>
      <table className="invoice-table">
        <thead>
          <tr>
            {INVOICE_ITEMS_HEADER.map((h) => <th key={h}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((it, i) => {
            const lineHt = it.qty * it.unitPrice
            const after = lineHt * (1 - invoice.discount_percent / 100)
            return (
              <tr key={i}>
                <td>{it.qty}</td>
                <td>{it.label}</td>
                <td>{eur(it.unitPrice)}</td>
                <td>{eur(after)}</td>
                <td>{eur(after)}</td>
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr><td colSpan={4}>Total H.T</td><td>{eur(afterDiscount)}</td></tr>
          <tr><td colSpan={4}>T.V.A 20 %</td><td>{eur(tva)}</td></tr>
          <tr><td colSpan={4}>Total T.T.C</td><td>{eur(ttc)}</td></tr>
          <tr><td colSpan={4}>Acompte versé</td><td>{eur(invoice.deposit)}</td></tr>
          <tr className="reste"><td colSpan={4}>Reste à payer</td><td>{eur(reste)}</td></tr>
        </tfoot>
      </table>
      <p className="invoice-foot">Merci de votre confiance — Garage Auto Racing, spécialiste Porsche depuis 1979.</p>
    </div>
  )
}

function FacturationTab() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [subTab, setSubTab] = useState<'factures' | 'vehicules' | 'nouvelle'>('factures')
  const [search, setSearch] = useState('')
  const [preview, setPreview] = useState<Invoice | null>(null)
  const [draft, setDraft] = useState<Invoice>({
    number: '',
    type: 'facture',
    customer_name: '',
    customer_phone: '',
    plate: '',
    items: [{ qty: 1, label: '', unitPrice: 0 }],
    discount_percent: 25,
    deposit: 0,
  })
  const [saving, setSaving] = useState(false)
  const [flash, setFlash] = useState('')

  const load = () => {
    Promise.all([fetchInvoices(), fetchVehicleRecords()])
      .then(([inv, veh]) => {
        setInvoices(inv)
        setVehicles(veh)
      })
      .catch(() => {
        setInvoices([])
        setVehicles([])
      })
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const q = search.trim().toLowerCase()
  const filteredInvoices = invoices.filter(
    (i) =>
      !q ||
      i.number.toLowerCase().includes(q) ||
      i.customer_name.toLowerCase().includes(q) ||
      i.plate.toLowerCase().includes(q),
  )

  const createNew = async () => {
    setSaving(true)
    try {
      const { nextInvoiceNumber, createInvoice } = await import('../lib/api')
      const number = await nextInvoiceNumber()
      const created = await createInvoice({
        ...draft,
        number,
        customer_name: draft.customer_name.trim() || 'Client comptoir',
        items: draft.items.filter((i) => i.label.trim()),
      })
      setPreview(created)
      setDraft({ ...draft, customer_name: '', customer_phone: '', plate: '', items: [{ qty: 1, label: '', unitPrice: 0 }], deposit: 0 })
      setFlash(`Document ${created.number} créé.`)
      load()
    } catch {
      setFlash('Création impossible pour le moment.')
    } finally {
      setSaving(false)
      window.setTimeout(() => setFlash(''), 4000)
    }
  }

  const saveVehicle = async () => {
    const v = vehicles
    void v
    try {
      const { createVehicleRecord } = await import('../lib/api')
      const form = document.getElementById('veh-form') as HTMLFormElement | null
      if (!form) return
      const fd = new FormData(form)
      await createVehicleRecord({
        plate: String(fd.get('plate') ?? '').toUpperCase().trim(),
        brand: String(fd.get('brand') ?? '').trim(),
        model: String(fd.get('model') ?? '').trim(),
        year: String(fd.get('year') ?? '').trim(),
        mileage: String(fd.get('mileage') ?? '').trim(),
        engine_code: String(fd.get('engine_code') ?? '').trim(),
        customer_name: String(fd.get('customer_name') ?? '').trim(),
        customer_phone: String(fd.get('customer_phone') ?? '').trim(),
        report_pdf: '',
      })
      setFlash('Dossier véhicule enregistré.')
      load()
    } catch {
      setFlash('Enregistrement impossible.')
    } finally {
      window.setTimeout(() => setFlash(''), 4000)
    }
  }

  return (
    <div>
      <div className="admin-tab-head">
        <h2>Atelier & Facturation</h2>
        <div className="admin-subtabs">
          <button type="button" className={subTab === 'factures' ? 'active' : ''} onClick={() => setSubTab('factures')}>Documents</button>
          <button type="button" className={subTab === 'nouvelle' ? 'active' : ''} onClick={() => setSubTab('nouvelle')}>Nouveau document</button>
          <button type="button" className={subTab === 'vehicules' ? 'active' : ''} onClick={() => setSubTab('vehicules')}>Dossiers véhicules</button>
        </div>
      </div>
      {flash && <div className="success-box">{flash}</div>}

      {subTab === 'factures' && (
        <>
          <div className="shop-toolbar">
            <div className="field" style={{ flex: '1 1 260px' }}>
              <label htmlFor="inv-search">Recherche (numéro, nom, plaque)</label>
              <input id="inv-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="FA-2026-001, Dupont, AB-123-CD…" />
            </div>
          </div>
          {loading ? (
            <div className="empty-box">Chargement…</div>
          ) : filteredInvoices.length === 0 ? (
            <div className="empty-box">Aucun document.</div>
          ) : (
            <div className="admin-list">
              {filteredInvoices.map((inv) => (
                <div className="admin-part-row" key={inv.id}>
                  <div className="admin-part-info">
                    <strong>{inv.number} — {inv.type === 'facture' ? 'Facture' : 'Devis'}</strong>
                    <span>{inv.customer_name}{inv.plate ? ` — ${inv.plate}` : ''} — {eur(inv.items.reduce((s, i) => s + i.qty * i.unitPrice, 0) * (1 - inv.discount_percent / 100) * 1.2)} T.T.C</span>
                  </div>
                  <div className="admin-row-actions">
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreview(inv)}>
                      <Search size={15} /> Voir / Imprimer
                    </button>
                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => {
                        if (window.confirm(`Supprimer ${inv.number} ?`)) void deleteInvoice(inv.id!).then(load)
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {subTab === 'nouvelle' && (
        <form
          className="admin-form-card"
          onSubmit={(e) => {
            e.preventDefault()
            void createNew()
          }}
        >
          <div className="form-row">
            <div className="field">
              <label htmlFor="nv-type">Type</label>
              <select id="nv-type" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as Invoice['type'] })}>
                <option value="facture">Facture</option>
                <option value="devis">Devis</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="nv-nom">Nom du client</label>
              <input id="nv-nom" value={draft.customer_name} onChange={(e) => setDraft({ ...draft, customer_name: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="nv-tel">Téléphone</label>
              <input id="nv-tel" value={draft.customer_phone} onChange={(e) => setDraft({ ...draft, customer_phone: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="nv-plaque">Immatriculation</label>
              <input id="nv-plaque" value={draft.plate} onChange={(e) => setDraft({ ...draft, plate: e.target.value.toUpperCase() })} placeholder="AB-123-CD" />
            </div>
          </div>

          <h3 style={{ fontSize: 20, margin: '10px 0 4px' }}>Lignes</h3>
          {draft.items.map((it, idx) => (
            <div className="form-row invoice-line" key={idx}>
              <div className="field">
                <label htmlFor={`il-q-${idx}`}>Qté</label>
                <input
                  id={`il-q-${idx}`}
                  inputMode="numeric"
                  value={String(it.qty)}
                  onChange={(e) => {
                    const items = [...draft.items]
                    items[idx] = { ...it, qty: Math.max(1, Number(e.target.value) || 1) }
                    setDraft({ ...draft, items })
                  }}
                />
              </div>
              <div className="field" style={{ flex: 3 }}>
                <label htmlFor={`il-l-${idx}`}>Désignation</label>
                <input
                  id={`il-l-${idx}`}
                  value={it.label}
                  onChange={(e) => {
                    const items = [...draft.items]
                    items[idx] = { ...it, label: e.target.value }
                    setDraft({ ...draft, items })
                  }}
                />
              </div>
              <div className="field">
                <label htmlFor={`il-p-${idx}`}>P.U. H.T (€)</label>
                <input
                  id={`il-p-${idx}`}
                  inputMode="decimal"
                  value={String(it.unitPrice)}
                  onChange={(e) => {
                    const items = [...draft.items]
                    items[idx] = { ...it, unitPrice: Number(e.target.value.replace(',', '.')) || 0 }
                    setDraft({ ...draft, items })
                  }}
                />
              </div>
              <button
                type="button"
                className="btn-delete"
                aria-label="Retirer la ligne"
                onClick={() => setDraft({ ...draft, items: draft.items.filter((_, i) => i !== idx) })}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setDraft({ ...draft, items: [...draft.items, { qty: 1, label: '', unitPrice: 0 }] })}
          >
            <Plus size={16} /> Ajouter une ligne
          </button>

          <div className="form-row" style={{ marginTop: 18 }}>
            <div className="field">
              <label htmlFor="nv-remise">Remise %</label>
              <input id="nv-remise" inputMode="numeric" value={String(draft.discount_percent)} onChange={(e) => setDraft({ ...draft, discount_percent: Number(e.target.value) || 0 })} />
            </div>
            <div className="field">
              <label htmlFor="nv-acompte">Acompte versé (€)</label>
              <input id="nv-acompte" inputMode="decimal" value={String(draft.deposit)} onChange={(e) => setDraft({ ...draft, deposit: Number(e.target.value.replace(',', '.')) || 0 })} />
            </div>
          </div>

          {draft.items.some((i) => i.label.trim()) && (
            <div className="invoice-preview-inline">
              <InvoiceDocument invoice={{ ...draft, number: 'aperçu', created_at: new Date().toISOString() }} />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={18} /> {saving ? 'Création…' : 'Créer le document (numérotation auto)'}
          </button>
        </form>
      )}

      {subTab === 'vehicules' && (
        <>
          <form id="veh-form" className="admin-form-card" onSubmit={(e) => { e.preventDefault(); void saveVehicle() }}>
            <div className="form-row">
              <div className="field"><label htmlFor="vh-plate">Plaque *</label><input id="vh-plate" name="plate" required placeholder="AB-123-CD" /></div>
              <div className="field"><label htmlFor="vh-brand">Marque</label><input id="vh-brand" name="brand" placeholder="Porsche" /></div>
            </div>
            <div className="form-row">
              <div className="field"><label htmlFor="vh-model">Modèle</label><input id="vh-model" name="model" placeholder="911 Carrera 3.2" /></div>
              <div className="field"><label htmlFor="vh-year">Année</label><input id="vh-year" name="year" placeholder="1987" /></div>
            </div>
            <div className="form-row">
              <div className="field"><label htmlFor="vh-km">Kilométrage</label><input id="vh-km" name="mileage" placeholder="145 000" /></div>
              <div className="field"><label htmlFor="vh-engine">Code moteur</label><input id="vh-engine" name="engine_code" placeholder="930/21" /></div>
            </div>
            <div className="form-row">
              <div className="field"><label htmlFor="vh-cn">Nom du client</label><input id="vh-cn" name="customer_name" /></div>
              <div className="field"><label htmlFor="vh-cp">Téléphone</label><input id="vh-cp" name="customer_phone" /></div>
            </div>
            <button type="submit" className="btn btn-primary"><Plus size={18} /> Enregistrer le dossier</button>
          </form>

          {vehicles.length > 0 && (
            <div className="admin-list" style={{ marginTop: 22 }}>
              {vehicles.map((v) => (
                <div className="admin-part-row" key={v.id}>
                  <div className="admin-part-info">
                    <strong>{v.plate} — {v.brand} {v.model}</strong>
                    <span>
                      {v.year} — {v.mileage} km — Code moteur : {v.engine_code || '—'} — {v.customer_name}
                    </span>
                  </div>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        void navigator.clipboard?.writeText(
                          `${v.plate} — ${v.brand} ${v.model} — ${v.year} — ${v.mileage} km — Code moteur : ${v.engine_code}`,
                        )
                        setFlash('Fiche copiée dans le presse-papiers.')
                        window.setTimeout(() => setFlash(''), 2500)
                      }}
                    >
                      Copier la fiche
                    </button>
                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => {
                        if (window.confirm('Supprimer ce dossier ?')) void deleteVehicleRecord(v.id!).then(load)
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {preview && (
        <div className="drawer-overlay" onClick={() => setPreview(null)}>
          <div className="modal-card invoice-modal" role="dialog" aria-label="Aperçu du document" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Aperçu — {preview.number}</h3>
              <button type="button" className="icon-btn" aria-label="Fermer" onClick={() => setPreview(null)}><X size={20} /></button>
            </div>
            <InvoiceDocument invoice={preview} />
            <div className="modal-actions">
              <button type="button" className="btn btn-dark" onClick={() => window.print()}>
                Imprimer / PDF
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setPreview(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// =====================================================================
// Onglet Apparence & Textes du Site
// =====================================================================

function ApparenceTab() {
  const { theme, persist } = useTheme()
  const [draft, setDraft] = useState(theme)
  const [flash, setFlash] = useState('')
  const [saving, setSaving] = useState(false)
  const heroRef = useRef<HTMLInputElement>(null)
  const atelierRef = useRef<HTMLInputElement>(null)
  const specRef = useRef<HTMLInputElement>(null)

  const pick = (key: 'heroImage' | 'atelierImage' | 'specialitesImage') => async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = await compressImage(file)
      setDraft((d) => ({ ...d, [key]: data }))
    } catch {
      setFlash('Photo illisible, essayez un autre fichier.')
    }
  }

  const save = async () => {
    setSaving(true)
    try {
      persist(draft)
      setFlash('Nouveau look appliqué sur tout le site.')
    } finally {
      setSaving(false)
      window.setTimeout(() => setFlash(''), 4000)
    }
  }

  const reset = () => {
    setFlash('Cliquez sur « Enregistrer » pour confirmer le retour au thème par défaut.')
  }

  return (
    <div style={{ maxWidth: 720 }}>
      <div className="admin-tab-head">
        <h2>Apparence & Textes du Site</h2>
      </div>

      <div className="admin-form-card">
        <h3 style={{ fontSize: 21, margin: 0 }}>Couleurs & fond</h3>
        <div className="form-row">
          <div className="field">
            <label htmlFor="th-btn">Couleur des boutons</label>
            <input
              id="th-btn"
              type="color"
              value={draft.buttonColor}
              onChange={(e) => setDraft({ ...draft, buttonColor: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="th-bar">Couleur des bandeaux</label>
            <select
              id="th-bar"
              value={draft.barColor}
              onChange={(e) => setDraft({ ...draft, barColor: e.target.value })}
            >
              <option value="#111111">Noir profond</option>
              <option value="#2a2d33">Anthracite</option>
              <option value="#a8842c">Or Prestige</option>
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="th-bg">Fond des pages</label>
          <select
            id="th-bg"
            value={draft.background}
            onChange={(e) => setDraft({ ...draft, background: e.target.value as typeof draft.background })}
          >
            <option value="blanc">Blanc pur</option>
            <option value="metal">Gris métallisé clair</option>
            <option value="carbone">Fibre de carbone subtile</option>
          </select>
        </div>

        <h3 style={{ fontSize: 21, margin: '26px 0 0' }}>Grandes images</h3>
        {([
          ['heroImage', 'Photo principale de la bannière d’accueil', heroRef],
          ['atelierImage', 'Photo de présentation de l’atelier', atelierRef],
          ['specialitesImage', 'Image des spécialités (Porsche, Smart, Expertise)', specRef],
        ] as const).map(([key, label, ref]) => (
          <div className="field" key={key}>
            <label>{label}</label>
            <div className="theme-img-row">
              <img src={draft[key]} alt="" className="theme-img-thumb" />
              <button type="button" className="btn btn-outline btn-sm" onClick={() => ref.current?.click()}>
                <ImagePlus size={16} /> Remplacer
              </button>
            </div>
            <input ref={ref} type="file" accept="image/*" style={{ display: 'none' }} onChange={pick(key)} />
          </div>
        ))}

        <h3 style={{ fontSize: 21, margin: '26px 0 0' }}>Textes de la page d’accueil</h3>
        <div className="field">
          <label htmlFor="th-titre">Grand titre de la bannière</label>
          <input id="th-titre" value={draft.heroTitle} onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="th-sstitre">Sous-titre</label>
          <textarea id="th-sstitre" value={draft.heroSubtitle} onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })} style={{ minHeight: 80 }} />
        </div>
        <div className="field">
          <label htmlFor="th-atelier">Texte de présentation de l’atelier</label>
          <textarea id="th-atelier" value={draft.atelierText} onChange={(e) => setDraft({ ...draft, atelierText: e.target.value })} style={{ minHeight: 100 }} />
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="th-hours">Horaires d’ouverture</label>
            <input id="th-hours" value={draft.hours} onChange={(e) => setDraft({ ...draft, hours: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="th-p1">Téléphone 1</label>
            <input id="th-p1" value={draft.phone1} onChange={(e) => setDraft({ ...draft, phone1: e.target.value })} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="th-p2">Téléphone 2</label>
          <input id="th-p2" value={draft.phone2} onChange={(e) => setDraft({ ...draft, phone2: e.target.value })} />
        </div>

        {flash && <div className="success-box">{flash}</div>}
        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={() => void save()} disabled={saving}>
            <Save size={18} /> {saving ? 'Enregistrement…' : 'Enregistrer les modifications du site'}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              void import('../lib/api').then(({ DEFAULT_THEME }) => {
                setDraft(DEFAULT_THEME)
                reset()
              })
            }}
          >
            <RotateCcw size={17} /> Réinitialiser le thème par défaut
          </button>
        </div>
      </div>
    </div>
  )
}

// =====================================================================
// Page Admin
// =====================================================================

export default function Admin() {
  const { isAdmin, loginAdmin, logoutAdmin } = useAuth()
  const [tab, setTab] = useState<TabId>('catalogue')

  if (!isAdmin) {
    return <LoginScreen onLogin={loginAdmin} />
  }

  return (
    <>
      <section className="page-hero">
        <div className="container admin-hero">
          <div>
            <span className="kicker">Espace Admin</span>
            <h1>Gestion du site & de l’atelier</h1>
          </div>
          <button type="button" className="btn btn-outline-light" onClick={logoutAdmin}>
            <LogOut size={18} /> Déconnexion
          </button>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <div className="admin-tabs" role="tablist" aria-label="Sections d’administration">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={`admin-tab${tab === t.id ? ' active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <t.icon size={18} /> {t.label}
              </button>
            ))}
          </div>

          <div className="admin-panel">
            {tab === 'catalogue' && <CatalogueTab />}
            {tab === 'promo' && <PromoTab />}
            {tab === 'avis' && <AvisTab />}
            {tab === 'rdv' && <RdvTab />}
            {tab === 'forum' && <ForumTab />}
            {tab === 'membres' && <MembresTab />}
            {tab === 'facturation' && <FacturationTab />}
            {tab === 'apparence' && <ApparenceTab />}
          </div>
        </div>
      </section>
    </>
  )
}
