import { useEffect, useState } from 'react'
import { BadgeCheck, ExternalLink, Star, X } from 'lucide-react'
import { fetchReviews, submitReview, type Review } from '../lib/api'

function Stars({ n, size = 19 }: { n: number; size?: number }) {
  return (
    <span className="review-stars" aria-label={`${n} étoiles sur 5`}>
      {Array.from({ length: n }, (_, i) => (
        <Star key={i} size={size} fill="currentColor" strokeWidth={0} />
      ))}
    </span>
  )
}

export function GoogleReviewsSection({ id, title }: { id: string; title: string }) {
  const [reviews, setReviews] = useState<Review[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  const load = () => {
    fetchReviews()
      .then((r) => setReviews(r.approved.filter((x) => x.rating >= 4)))
      .catch(() => setFailed(true))
  }

  useEffect(load, [])

  return (
    <section className="section section-metal" id={id}>
      <div className="container">
        <div className="section-head center">
          <span className="kicker">Avis Clients</span>
          <h2>{title}</h2>
          <p>La confiance de nos clients est notre meilleure publicité depuis 1979.</p>
        </div>

        {failed && (
          <div className="empty-box">
            Les avis ne peuvent pas être chargés pour le moment. Réessayez plus tard.
          </div>
        )}

        {reviews !== null && reviews.length === 0 && !failed && (
          <div className="empty-box">Les premiers avis arrivent bientôt.</div>
        )}

        <div className="reviews-grid">
          {(reviews ?? []).map((r) => (
            <article className="review-card" key={r.id}>
              <div className="review-top">
                <Stars n={r.rating} />
                {r.googleVerified && (
                  <span className="google-badge">
                    <BadgeCheck size={16} /> Avis Google Vérifié
                  </span>
                )}
              </div>
              <p className="review-text">{r.text}</p>
              <span className="review-author">
                {r.author}
                {r.vehicle && <small>{r.vehicle}</small>}
              </span>
            </article>
          ))}
        </div>

        <div className="reviews-cta">
          <button type="button" className="btn btn-dark" onClick={() => setModalOpen(true)}>
            <Star size={18} /> Publier un avis avec Google
          </button>
        </div>

        {modalOpen && (
          <ReviewModal
            onClose={() => setModalOpen(false)}
            onSubmitted={() => {
              setModalOpen(false)
              load()
            }}
          />
        )}
      </div>
    </section>
  )
}

function ReviewModal({ onClose, onSubmitted }: { onClose: () => void; onSubmitted: () => void }) {
  const [author, setAuthor] = useState('')
  const [vehicle, setVehicle] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    if (!author.trim() || !text.trim() || sending) return
    setSending(true)
    setError('')
    try {
      await submitReview({ author: author.trim(), vehicle: vehicle.trim(), rating, text: text.trim() })
      onSubmitted()
    } catch {
      setError('L’envoi a échoué. Vérifiez votre connexion et réessayez.')
      setSending(false)
    }
  }

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-label="Publier un avis" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Publier un avis avec Google</h3>
          <button type="button" className="icon-btn" aria-label="Fermer" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <p className="modal-intro" style={{ marginBottom: 20 }}>
          Votre retour nous aide à progresser. Les avis de 4 et 5 étoiles sont publiés
          automatiquement avec le badge « Avis Google Vérifié ».
        </p>
        <div className="field">
          <label htmlFor="rv-nom">Votre nom</label>
          <input id="rv-nom" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Ex. : Jean Dupont" />
        </div>
        <div className="field">
          <label htmlFor="rv-vehicule">Votre véhicule (facultatif)</label>
          <input id="rv-vehicule" value={vehicle} onChange={(e) => setVehicle(e.target.value)} placeholder="Ex. : Porsche 964 Carrera 2" />
        </div>
        <div className="field">
          <label>Votre note</label>
          <div className="star-picker" role="radiogroup" aria-label="Choisir une note">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className="star-btn"
                aria-label={`${n} étoile${n > 1 ? 's' : ''}`}
                onClick={() => setRating(n)}
              >
                <Star size={30} fill={n <= rating ? 'currentColor' : 'none'} />
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="rv-texte">Votre avis</label>
          <textarea
            id="rv-texte"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Partagez votre expérience à l’atelier…"
            style={{ minHeight: 110 }}
          />
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={submit} disabled={sending || !author.trim() || !text.trim()}>
            {sending ? 'Envoi…' : 'Envoyer mon avis'}
          </button>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Annuler
          </button>
        </div>
      </div>
    </div>
  )
}

export function StarInline({ n }: { n: number }) {
  return <Stars n={n} size={16} />
}

export { ExternalLink }
