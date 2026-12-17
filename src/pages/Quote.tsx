import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarCheck, CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { GARAGE } from '../data/constants'

const BESOINS = [
  'Révision / Entretien',
  'Réparation mécanique',
  'Diagnostic & RDV Atelier',
  'Porsche — restauration ou expertise',
  'Pièce auto (vente ou échange standard)',
  'Contrôle technique',
  'Autre demande',
]

export default function Quote() {
  const [sent, setSent] = useState(false)
  const [searchParams] = useSearchParams()
  const [besoin, setBesoin] = useState('')

  useEffect(() => {
    const piece = searchParams.get('piece')
    if (piece) {
      setBesoin(`Demande de prix — Pièce : ${piece}${searchParams.get('ref') ? ` (réf. ${searchParams.get('ref')})` : ''}`)
    }
  }, [searchParams])

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="kicker">Contact & Devis</span>
          <h1>Parlons de votre voiture</h1>
          <p>
            Remplissez ces quelques champs : nous vous rappelons rapidement avec un devis
            gratuit et sans engagement. Vous pouvez aussi simplement nous appeler.
          </p>
        </div>
      </section>

      <section className="section-tight" style={{ paddingTop: 56, paddingBottom: 96 }}>
        <div className="container contact-grid">
          {sent ? (
            <div className="success-box">
              <CheckCircle2 size={28} />
              <div>
                <strong style={{ color: 'var(--ink)' }}>Merci, votre demande est bien envoyée.</strong>
                <br />
                Un membre de l’atelier vous rappelle dès que possible au numéro indiqué.
                Pour une urgence, appelez-nous au {GARAGE.phones[0]}.
                <div style={{ marginTop: 18 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '12px 26px', fontSize: 16 }}
                    onClick={() => setSent(false)}
                  >
                    Faire une autre demande
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form className="form-card" onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="nom">Votre nom</label>
                <input id="nom" name="nom" placeholder="Ex. : Jean Dupont" required />
              </div>
              <div className="field">
                <label htmlFor="tel">Votre téléphone</label>
                <input id="tel" name="tel" type="tel" placeholder="Ex. : 06 12 34 56 78" required />
              </div>
              <div className="field">
                <label htmlFor="modele">Modèle de voiture</label>
                <input id="modele" name="modele" placeholder="Ex. : Porsche 911 de 1987" required />
              </div>
              <div className="field">
                <label htmlFor="besoin">Votre besoin</label>
                <select
                  id="besoin"
                  name="besoin"
                  required
                  value={besoin}
                  onChange={(e) => setBesoin(e.target.value)}
                >
                  <option value="" disabled>Choisir…</option>
                  {BESOINS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary btn-block">
                Envoyer ma demande
              </button>
              <p className="drawer-note" style={{ textAlign: 'center' }}>
                Vos coordonnées servent uniquement à vous recontacter.
              </p>
            </form>
          )}

          <aside className="info-card">
            <div className="info-item">
              <span className="icon"><Phone size={20} /></span>
              <div>
                <h4>Téléphones</h4>
                <p>
                  <a href={`tel:${GARAGE.phones[0].replace(/\s/g, '')}`}>{GARAGE.phones[0]}</a>
                  <br />
                  <a href={`tel:${GARAGE.phones[1].replace(/\s/g, '')}`}>{GARAGE.phones[1]}</a>
                </p>
              </div>
            </div>
            <div className="info-item">
              <span className="icon"><MapPin size={20} /></span>
              <div>
                <h4>Adresse</h4>
                <p>{GARAGE.address}</p>
              </div>
            </div>
            <div className="info-item">
              <span className="icon"><Clock size={20} /></span>
              <div>
                <h4>Horaires</h4>
                <p>{GARAGE.hours}<br /><span style={{ color: '#85888e' }}>Samedi et dimanche : fermé</span></p>
              </div>
            </div>
            <div className="info-item">
              <span className="icon"><Mail size={20} /></span>
              <div>
                <h4>Email</h4>
                <p><a href={`mailto:${GARAGE.email}`}>{GARAGE.email}</a></p>
              </div>
            </div>
            <div className="info-item">
              <span className="icon"><CalendarCheck size={20} /></span>
              <div>
                <h4>Réponse rapide</h4>
                <p>Sous 24 h ouvrées. Devis gratuit, sans engagement.</p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
