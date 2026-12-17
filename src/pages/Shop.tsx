import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Clock,
  Link2,
  MessageCircle,
  PackageSearch,
  Phone,
  Plus,
  Search,
  Smartphone,
  Tag,
  Truck,
} from 'lucide-react'
import {
  AVAILABILITY_META,
  DELIVERY_NOTE,
  GARAGE,
  MODEL_GROUPS,
  formatPrice,
  type Availability,
  type Part,
} from '../data/constants'
import { useParts } from '../context/PartsContext'
import { useCart } from '../context/CartContext'
import { fetchPromo } from '../lib/api'

type ModelFilter = (typeof MODEL_GROUPS)[number] | 'Tous modèles'

function availabilityBadge(a: Availability) {
  const meta = AVAILABILITY_META[a]
  return <span className={`badge ${meta.badge}`}>{meta.label}</span>
}

function copyToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text)
  }
}

function PartCard({ part }: { part: Part }) {
  const { add } = useCart()
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)
  const meta = AVAILABILITY_META[part.availability]
  const inStock = part.availability === 'en-stock'
  const priceOnDemand = part.price === null
  const url = `${window.location.origin}/boutique?piece=${encodeURIComponent(part.reference)}`

  const shareText = `${part.title} — Réf. ${part.reference} — ${formatPrice(part.price)} — Garage Auto Racing, ${GARAGE.phones[0]}`

  const askPrice = () => {
    navigate(
      `/devis?piece=${encodeURIComponent(part.title)}&ref=${encodeURIComponent(part.reference)}`,
    )
  }

  return (
    <article className="part-card">
      <div className="part-img">
        <img src={part.image} alt={part.title} loading="lazy" />
        <span className="part-availability">{availabilityBadge(part.availability)}</span>
      </div>
      <div className="part-body">
        <span className="part-type">{part.model}</span>
        <h3>{part.title}</h3>
        <p className="part-desc">{part.description}</p>
        <div className="part-compat">
          <strong>Compatibilité & État</strong>
          {part.compat}
        </div>
        <div className="part-lead">
          <Clock size={17} />
          <span>{part.leadTime || 'Délai confirmé selon commande'}</span>
        </div>
        <div className="part-price">
          {priceOnDemand ? (
            <span className="poad">Prix sur demande</span>
          ) : (
            <>
                  {part.price !== null ? part.price.toFixed(2).replace('.', ',') : ''} <small>€</small>
            </>
          )}
        </div>
        {part.availability === 'epuise' && (
          <span className="stock-note low">Rupture de stock</span>
        )}
        <div className="part-actions">
          {priceOnDemand ? (
            <button type="button" className="btn btn-dark btn-block" onClick={askPrice}>
              Demander le prix / Devis
            </button>
          ) : inStock ? (
            <button type="button" className="btn btn-primary btn-block" onClick={() => add(part)}>
              <Plus size={20} /> Ajouter au panier
            </button>
          ) : part.availability === 'epuise' ? (
            <button type="button" className="btn btn-outline btn-block" disabled>
              Rupture de stock
            </button>
          ) : (
            <button type="button" className="btn btn-dark btn-block" onClick={askPrice}>
              {meta.note === 'Disponible sur commande'
                ? 'Commander cette pièce'
                : 'Demander le démontage'}
            </button>
          )}
          <div className="share-row">
            <a
              className="share-btn"
              href={`https://wa.me/?text=${encodeURIComponent(`${shareText} — ${url}`)}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Partager sur WhatsApp"
            >
              <MessageCircle size={16} /> WhatsApp
            </a>
            <a
              className="share-btn"
              href={`sms:?&body=${encodeURIComponent(`${shareText} — ${url}`)}`}
              aria-label="Partager par SMS"
            >
              <Smartphone size={16} /> SMS
            </a>
            <button
              type="button"
              className="share-btn"
              onClick={() => {
                copyToClipboard(`${shareText} — ${url}`)
                setCopied(true)
                window.setTimeout(() => setCopied(false), 2500)
              }}
            >
              <Link2 size={16} /> {copied ? 'Lien copié' : 'Copier le lien'}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function Shop() {
  const { parts, loading } = useParts()
  const [query, setQuery] = useState('')
  const [model, setModel] = useState<ModelFilter>('Tous modèles')
  const [promo, setPromo] = useState<{ text: string; percent: number | null } | null>(null)

  useEffect(() => {
    fetchPromo()
      .then(setPromo)
      .catch(() => setPromo({ text: '', percent: null }))
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return parts.filter((p) => {
      if (model !== 'Tous modèles' && p.model !== model) return false
      if (!q) return true
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q)
      )
    })
  }, [parts, query, model])

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="kicker">Catalogue Pièces</span>
          <h1>Pièces mécaniques sportives</h1>
          <p>
            Vente simple ou échange standard avec reprise de votre pièce usagée.
            Retrait gratuit au garage ou livraison à domicile.
          </p>
        </div>
      </section>

      <section className="section-tight" style={{ paddingTop: 48 }}>
        <div className="container">
          {promo?.text?.trim() && (
            <div className="promo-band page" role="status">
              <Tag size={22} />
              <span>
                <strong>{promo.text}</strong>
                {promo.percent ? ` — ${promo.percent} % de remise avec le code PORSCHE10 dans votre panier` : ''}
              </span>
            </div>
          )}

          <div className="delivery-note">
            <Truck size={22} />
            <span>
              <strong>Livraison & Délais :</strong> {DELIVERY_NOTE.replace('Livraison & Délais : ', '')}
            </span>
          </div>

          <div className="shop-bar">
            <div>
              <strong>Vous préférez appeler ?</strong>
              <div className="shop-bar-hint">Notre équipe vous répond directement.</div>
            </div>
            <a className="call" href={`tel:${GARAGE.phones[0].replace(/\s/g, '')}`}>
              <Phone size={22} /> {GARAGE.phones[0]}
            </a>
          </div>

          <div className="model-select" role="group" aria-label="Filtrer par modèle">            {(['Tous modèles', ...MODEL_GROUPS] as ModelFilter[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`model-chip${model === m ? ' active' : ''}`}
                onClick={() => setModel(m)}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="shop-toolbar">
            <div className="search-field field" style={{ flex: '1 1 280px', position: 'relative' }}>
              <label
                htmlFor="recherche"
                style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}
              >
                Recherche
              </label>
              <Search
                size={19}
                style={{ position: 'absolute', left: 17, top: 21, color: 'var(--muted)', pointerEvents: 'none' }}
              />
              <input
                id="recherche"
                type="search"
                placeholder="Rechercher par nom ou référence…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ paddingLeft: 46 }}
              />
            </div>
          </div>

          {loading ? (
            <div className="empty-box">Chargement du catalogue…</div>
          ) : filtered.length === 0 ? (
            <div className="empty-box">
              <PackageSearch size={36} style={{ margin: '0 auto 12px' }} />
              Aucune pièce ne correspond à votre recherche.<br />
              Essayez un autre mot-clé ou changez de modèle.
            </div>
          ) : (
            <div className="parts-grid" style={{ paddingBottom: 72 }}>
              {filtered.map((p) => (
                <PartCard key={p.id} part={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
