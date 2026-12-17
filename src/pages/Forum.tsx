import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  BadgeCheck,
  Car,
  ImagePlus,
  LogIn,
  LogOut,
  MessageCircle,
  Pin,
  Search,
  ShieldAlert,
  ThumbsUp,
  UserPlus,
  X,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import {
  createReply,
  createTopic,
  fetchProfiles,
  fetchReplies,
  fetchTopics,
  type ForumReply,
  type ForumTopic,
  type Profile,
} from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { compressImage } from '../lib/image'

const CATEGORIES = [
  'Spécial Porsche & Flat-6',
  'Voitures Anciennes & Collection',
  'Mécanique, Carburation & Diagnostic',
  'Restauration, Carrosserie & Sellerie',
  'Smart & Prestige',
] as const

function gradeOf(count: number, pseudo: string, specialRank: string | null): { label: string; official: boolean } {
  if (pseudo === 'Garage Auto Racing') return { label: "Maître d'Atelier — Garage Auto Racing", official: true }
  if (specialRank) return { label: specialRank, official: false }
  if (count > 50) return { label: 'Légende de l’Atelier', official: false }
  if (count > 20) return { label: 'Expert Flat-6', official: false }
  if (count > 5) return { label: 'Passionné Confirmé', official: false }
  return { label: 'Apprenti Mécano', official: false }
}

export default function Forum() {
  const { session, profile } = useAuth()
  const [topics, setTopics] = useState<ForumTopic[] | null>(null)
  const [replies, setReplies] = useState<ForumReply[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [category, setCategory] = useState<string>('Toutes')
  const [query, setQuery] = useState('')
  const [openTopic, setOpenTopic] = useState<string | null>(null)
  const [newOpen, setNewOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)

  const load = () => {
    fetchTopics()
      .then((t) => {
        setTopics(t)
        return fetchReplies(t.map((x) => x.id))
      })
      .then(setReplies)
      .catch(() => setTopics([]))
    fetchProfiles().then(setProfiles).catch(() => setProfiles([]))
  }

  useEffect(load, [])

  const statsOf = (pseudo: string) => {
    const t = topics?.filter((x) => x.author_pseudo === pseudo).length ?? 0
    const r = replies.filter((x) => x.author_pseudo === pseudo).length
    const prof = profiles.find((p) => p.pseudo === pseudo)
    return { count: t + r, profile: prof ?? null }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (topics ?? []).filter((t) => {
      if (category !== 'Toutes' && t.category !== category) return false
      if (!q) return true
      return (
        t.title.toLowerCase().includes(q) ||
        t.message.toLowerCase().includes(q) ||
        t.author_pseudo.toLowerCase().includes(q)
      )
    })
  }, [topics, category, query])

  const openReplies = replies.filter((r) => r.topic_id === openTopic)

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="kicker">Forum & Entraide</span>
          <h1>Forum des Passionnés</h1>
          <p>
            Porsche & Mécanique Ancienne : partagez vos expériences, posez vos questions
            et bénéficiez des réponses officielles de notre atelier.
          </p>
        </div>
      </section>

      <section className="section-tight" style={{ paddingTop: 44 }}>
        <div className="container">
          <div className="forum-topbar">
            <div className="forum-auth">
              {session ? (
                <>
                  <Link to="/forum" className="btn btn-outline btn-sm" onClick={(e) => { e.preventDefault(); setOpenTopic('__profil__') }}>
                    Mon profil
                  </Link>
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={async () => {
                      await supabase.auth.signOut()
                    }}
                  >
                    <LogOut size={16} /> Déconnexion
                  </button>
                </>
              ) : (
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setAuthOpen(true)}>
                  <LogIn size={16} /> Connexion / Créer un compte Membre
                </button>
              )}
            </div>
            <button type="button" className="btn btn-dark btn-sm" onClick={() => setNewOpen(true)}>
              <MessageCircle size={16} /> Nouveau sujet
            </button>
          </div>

          {/* ---------- Filtres ---------- */}
          <div className="model-select" role="group" aria-label="Filtrer par catégorie">
            {(['Toutes', ...CATEGORIES] as string[]).map((c) => (
              <button
                key={c}
                type="button"
                className={`model-chip${category === c ? ' active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="shop-toolbar">
            <div className="field" style={{ flex: '1 1 280px', position: 'relative' }}>
              <label
                htmlFor="forum-search"
                style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}
              >
                Recherche
              </label>
              <Search
                size={19}
                style={{ position: 'absolute', left: 17, top: 21, color: 'var(--muted)', pointerEvents: 'none' }}
              />
              <input
                id="forum-search"
                type="search"
                placeholder="Rechercher un mot-clé (ex. : carburateur, valeur agréée)…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ paddingLeft: 46 }}
              />
            </div>
          </div>

          {/* ---------- Sujets ---------- */}
          {topics !== null && filtered.length === 0 && (
            <div className="empty-box">
              Aucun sujet ne correspond. Lancez la discussion avec « Nouveau sujet » !
            </div>
          )}

          <div className="topic-list">
            {filtered.map((t) => {
              const s = statsOf(t.author_pseudo)
              const grade = gradeOf(s.count, t.author_pseudo, s.profile?.special_rank ?? null)
              const replyCount = replies.filter((r) => r.topic_id === t.id).length
              return (
                <article className={`topic-card${t.pinned ? ' pinned' : ''}`} key={t.id}>
                  <div className="topic-head">
                    <div>
                      <span className="topic-cat">{t.category}</span>
                      <h3>
                        {t.pinned && <Pin size={17} style={{ verticalAlign: '-3px', color: 'var(--gold)', marginRight: 7 }} />}
                        {t.title}
                      </h3>
                      <span className="topic-author">
                        {t.author_pseudo}
                        {t.author_car && <small> — {t.author_car}</small>}
                        <span className={`rank-badge${grade.official ? ' official' : ''}`}>{grade.label}</span>
                      </span>
                    </div>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpenTopic(openTopic === t.id ? null : t.id)}>
                      {replyCount} réponse{replyCount > 1 ? 's' : ''}
                    </button>
                  </div>
                  <p className="topic-msg">{t.message}</p>

                  {openTopic === t.id && (
                    <div className="topic-replies">
                      {openReplies.length === 0 && <p className="drawer-note">Aucune réponse pour le moment. Lancez la discussion !</p>}
                      {openReplies.map((r) => {
                        const rs = statsOf(r.author_pseudo)
                        const rGrade = gradeOf(rs.count, r.author_pseudo, rs.profile?.special_rank ?? null)
                        return (
                          <div className={`reply${r.is_official ? ' official' : ''}`} key={r.id}>
                            <div className="reply-head">
                              <strong>{r.author_pseudo}</strong>
                              {r.is_official && (
                                <span className="official-badge">
                                  <Award size={14} /> Réponse Officielle Atelier — Garage Auto Racing
                                </span>
                              )}
                              <span className={`rank-badge${rGrade.official ? ' official' : ''}`}>{rGrade.label}</span>
                            </div>
                            <p>{r.message}</p>
                            <button type="button" className="thanks-btn">
                              <ThumbsUp size={15} /> Merci / Utile
                            </button>
                          </div>
                        )
                      })}
                      <ReplyForm
                        topicId={t.id}
                        pseudo={profile?.pseudo ?? session?.user.email?.split('@')[0] ?? ''}
                        authorId={session?.user.id ?? null}
                        isAdmin={false}
                        onDone={() => {
                          fetchReplies((topics ?? []).map((x) => x.id)).then(setReplies)
                        }}
                      />
                      <div style={{ marginTop: 18 }}>
                        <Link to="/diagnostic" className="btn btn-dark btn-sm">
                          <Car size={16} /> Demander l’avis de l’Atelier (Devis / RDV)
                        </Link>
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>

          {/* ---------- Fiche profil public (démo) ---------- */}
          <div className="profiles-strip">
            {profiles.slice(0, 6).map((p) => {
              const s = statsOf(p.pseudo)
              const g = gradeOf(s.count, p.pseudo, p.special_rank)
              return (
                <article className="profile-card" key={p.id}>
                  {p.avatar ? (
                    <img src={p.avatar} alt={`Avatar de ${p.pseudo}`} className="avatar" />
                  ) : (
                    <span className="avatar placeholder"><BadgeCheck size={26} /></span>
                  )}
                  <strong>{p.pseudo}</strong>
                  <span className={`rank-badge${g.official ? ' official' : ''}`}>{g.label}</span>
                  {p.cars && <small>Garage virtuel : {p.cars}</small>}
                  {p.banned && (
                    <span className="banned-tag"><ShieldAlert size={13} /> Compte suspendu</span>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {newOpen && (
        <NewTopicModal
          pseudo={profile?.pseudo ?? session?.user.email?.split('@')[0] ?? ''}
          authorId={session?.user.id ?? null}
          onClose={() => setNewOpen(false)}
          onCreated={() => {
            setNewOpen(false)
            load()
          }}
        />
      )}

      {authOpen && <AuthModal onClose={() => { setAuthOpen(false); load() }} />}
    </>
  )
}

function ReplyForm({ topicId, pseudo, authorId, isAdmin, onDone }: {
  topicId: string
  pseudo: string
  authorId: string | null
  isAdmin: boolean
  onDone: () => void
}) {
  const [message, setMessage] = useState('')
  const [name, setName] = useState(pseudo)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    if (!message.trim() || sending) return
    setSending(true)
    setError('')
    try {
      await createReply({
        topic_id: topicId,
        message: message.trim(),
        author_pseudo: name.trim() || 'Visiteur',
        author_id: authorId,
        is_official: isAdmin,
      })
      setMessage('')
      onDone()
    } catch {
      setError('Envoi impossible pour le moment, réessayez.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="reply-form">
      {!pseudo && (
        <div className="field">
          <label htmlFor={`rep-nom-${topicId}`}>Votre pseudo</label>
          <input id={`rep-nom-${topicId}`} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. : Michel_911T" />
        </div>
      )}
      <div className="field">
        <label htmlFor={`rep-msg-${topicId}`}>Votre réponse</label>
        <textarea
          id={`rep-msg-${topicId}`}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Partagez votre expérience…"
          style={{ minHeight: 90 }}
        />
      </div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <button type="button" className="btn btn-primary btn-sm" onClick={submit} disabled={sending || !message.trim()}>
        {sending ? 'Envoi…' : 'Publier ma réponse'}
      </button>
    </div>
  )
}

function NewTopicModal({ pseudo, authorId, onClose, onCreated }: {
  pseudo: string
  authorId: string | null
  onClose: () => void
  onCreated: () => void
}) {
  const [category, setCategory] = useState<string>(CATEGORIES[0])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [name, setName] = useState(pseudo)
  const [car, setCar] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const topicPhotoRef = useRef<HTMLInputElement>(null)

  const onPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setPhoto(await compressImage(file))
    } catch {
      setError('Photo illisible, essayez un autre fichier.')
    }
  }

  const submit = async () => {
    if (!title.trim() || !message.trim() || sending) return
    setSending(true)
    setError('')
    try {
      await createTopic({
        category,
        title: title.trim(),
        message: photo ? `${message.trim()}\n\n[photo jointe]` : message.trim(),
        author_pseudo: name.trim() || 'Visiteur',
        author_car: car.trim(),
        author_id: authorId,
      })
      onCreated()
    } catch {
      setError('La création du sujet a échoué. Réessayez.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-label="Nouveau sujet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Nouveau sujet de discussion</h3>
          <button type="button" className="icon-btn" aria-label="Fermer" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="nt-pseudo">Votre pseudo</label>
            <input id="nt-pseudo" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. : Michel_911T" />
          </div>
          <div className="field">
            <label htmlFor="nt-car">Votre voiture</label>
            <input id="nt-car" value={car} onChange={(e) => setCar(e.target.value)} placeholder="Ex. : Porsche Carrera 3.2 - 1987" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="nt-cat">Catégorie</label>
          <select id="nt-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="nt-titre">Titre du sujet *</label>
          <input id="nt-titre" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Décrivez votre sujet en une phrase" />
        </div>
        <div className="field">
          <label htmlFor="nt-msg">Votre message *</label>
          <textarea id="nt-msg" value={message} onChange={(e) => setMessage(e.target.value)} style={{ minHeight: 110 }} placeholder="Symptômes, contexte, ce que vous avez déjà vérifié…" />
        </div>
        <div className="field">
          <label>Photo (facultatif — pièce, moteur, diagnostic)</label>
          <div className="photo-drop" onClick={() => topicPhotoRef.current?.click()} role="button" tabIndex={0}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <ImagePlus size={18} /> Importer une photo
            </span>
          </div>
          <input ref={topicPhotoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onPhoto} />
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={submit} disabled={sending || !title.trim() || !message.trim()}>
            {sending ? 'Publication…' : 'Publier le sujet'}
          </button>
          <button type="button" className="btn btn-outline" onClick={onClose}>Annuler</button>
        </div>
      </div>
    </div>
  )
}

function AuthModal({ onClose }: { onClose: () => void }) {
  const { signUpMember, signInMember } = useAuth()
  const [mode, setMode] = useState<'connexion' | 'inscription'>('connexion')
  const [pseudo, setPseudo] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [avatar, setAvatar] = useState('')
  const [cars, setCars] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const avatarInputRef = useRef<HTMLInputElement>(null)

  const onAvatar = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setAvatar(await compressImage(file))
    } catch {
      setError('Photo illisible.')
    }
  }

  const submit = async () => {
    if (!email.trim() || !password || sending) return
    setSending(true)
    setError('')
    if (mode === 'inscription') {
      const res = await signUpMember(pseudo, email.trim(), password, { avatar, cars: cars.trim() })
      if (res.error) {
        setError(res.error)
        setSending(false)
        return
      }
      onClose()
    } else {
      const res = await signInMember(email.trim(), password)
      if (res.error) {
        setError(res.error)
        setSending(false)
        return
      }
      onClose()
    }
  }

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-label="Compte membre" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{mode === 'connexion' ? 'Connexion Membre' : 'Créer un compte Membre'}</h3>
          <button type="button" className="icon-btn" aria-label="Fermer" onClick={onClose}><X size={20} /></button>
        </div>
        {mode === 'inscription' && (
          <>
            <div className="field">
              <label htmlFor="au-pseudo">Pseudo</label>
              <input id="au-pseudo" value={pseudo} onChange={(e) => setPseudo(e.target.value)} placeholder="Ex. : Michel_911T" />
            </div>
            <div className="field">
              <label htmlFor="au-cars">Vos voitures (garage virtuel)</label>
              <input id="au-cars" value={cars} onChange={(e) => setCars(e.target.value)} placeholder="Ex. : Porsche Carrera 3.2 - 1987" />
            </div>
            <div className="field">
              <label>Avatar</label>
              <div className="photo-drop" onClick={() => avatarInputRef.current?.click()} role="button" tabIndex={0}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <ImagePlus size={18} /> {avatar ? 'Photo chargée' : 'Importer un avatar'}
                </span>
              </div>
              <input ref={avatarInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onAvatar} />
            </div>
          </>
        )}
        <div className="field">
          <label htmlFor="au-email">Email</label>
          <input id="au-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Ex. : jean@exemple.fr" />
        </div>
        <div className="field">
          <label htmlFor="au-pass">Mot de passe</label>
          <input id="au-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6 caractères minimum" />
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={submit} disabled={sending || !email.trim() || !password}>
            {sending ? 'Un instant…' : mode === 'connexion' ? 'Se connecter' : 'Créer mon compte'}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setMode(mode === 'connexion' ? 'inscription' : 'connexion')}
          >
            {mode === 'connexion' ? (
              <><UserPlus size={17} /> Créer un compte</>
            ) : (
              'J’ai déjà un compte'
            )}
          </button>
        </div>
        <p className="drawer-note" style={{ marginTop: 14 }}>
          L’inscription est gratuite et permet de participer au forum, d’afficher votre
          garage virtuel et de gagner des grades d’activité.
        </p>
      </div>
    </div>
  )
}
