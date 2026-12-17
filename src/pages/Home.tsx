import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { GARAGE } from '../data/constants'
import { CheckCircle2, ChevronRight, Cog, Gauge, Award, X, ShieldCheck, Tag } from 'lucide-react'
import { goToSection } from '../components/Navbar'
import { GoogleReviewsSection } from '../components/Reviews'
import { useTheme } from '../context/ThemeContext'
import { fetchPromo } from '../lib/api'

type Service = {
  icon: typeof Cog
  title: string
  intro: string
  items: string[]
}

const SERVICES: Service[] = [
  {
    icon: Award,
    title: 'Spécialiste Porsche & Prestige',
    intro:
      '47 ans de spécialisation Porsche et véhicules de prestige. Un suivi complet, de la simple révision à la restauration d’exception.',
    items: [
      'Entretien et réparation Porsche anciennes et modernes',
      'Restauration complète : mécanique, carrosserie, sellerie',
      'Véhicules de collection et de prestige toutes marques',
      'Pièces d’origine et pièces usinées à l’atelier',
    ],
  },
  {
    icon: Cog,
    title: 'Mécanique & Moteur',
    intro:
      'Du diagnostic à la reconstruction complète du moteur, un savoir-faire d’ingénieur au service de votre automobile.',
    items: [
      'Diagnostic, révision et reconstruction de moteurs',
      'Embrayages, boîtes de vitesses et transmissions',
      'Injecteurs et carburateurs (banc d’essai)',
      'Fabrication et rectification de pièces : tournage, fraisage',
    ],
  },
  {
    icon: Gauge,
    title: 'Diagnostic & Entretien',
    intro:
      'Un diagnostic précis et un entretien rigoureux pour rouler en toute sécurité, toutes marques confondues, y compris Smart.',
    items: [
      'Diagnostic électronique et mécanique complet',
      'Révisions selon le carnet du constructeur',
      'Freinage : disques, plaquettes, étriers',
      'Préparation au contrôle technique et contre-visite',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Expertise & Optimisation',
    intro:
      'Un regard d’expert sur votre véhicule, et une mise au point soignée pour en tirer le meilleur.',
    items: [
      'Expertise judiciaire et valeur agréée',
      'Analyse des gaz et optimisation moteur',
      'Filtres à particules et catalyseurs',
      'Systèmes d’éclairage et réglage des feux',
    ],
  },
]

export default function Home() {
  const [selected, setSelected] = useState<Service | null>(null)
  const [promo, setPromo] = useState<{ text: string; percent: number | null } | null>(null)
  const { theme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    fetchPromo()
      .then(setPromo)
      .catch(() => setPromo({ text: '', percent: null }))
  }, [])

  return (
    <>
      {/* ---------- Bandeau promotionnel ---------- */}
      {promo?.text?.trim() && (
        <div className="promo-band page top" role="status">
          <Tag size={20} />
          <span>
            <strong>{promo.text}</strong>
            {promo.percent ? ` — ${promo.percent} % de remise avec le code PORSCHE10 dans votre panier` : ''}
          </span>
        </div>
      )}

      {/* ---------- Hero noir ---------- */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="kicker">Savoir-faire • Depuis 1979</span>
            <h1>
              {theme.heroTitle.split(' ').slice(0, -2).join(' ')}{' '}
              <em>{theme.heroTitle.split(' ').slice(-2).join(' ')}</em>
            </h1>
            <p className="hero-lead">{theme.heroSubtitle}</p>
            <div className="hero-actions">
              <Link to="/boutique" className="btn btn-primary">
                Catalogue Pièces
              </Link>
              <Link to="/diagnostic" className="btn btn-outline-light">
                Diagnostic & RDV Atelier
              </Link>
            </div>
          </div>
          <figure className="hero-figure" style={{ margin: 0 }}>
            <span className="hero-since">Depuis 1979</span>
            <img
              src={theme.heroImage}
              alt="Porsche au Garage Auto Racing"
            />
            <figcaption>Porsche — notre spécialité depuis 47 ans</figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- L'Atelier ---------- */}
      <section className="section" id="atelier">
        <div className="container split">
          <figure className="split-figure" style={{ margin: 0 }}>
            <img
              src={theme.atelierImage}
              alt="Porsche ancienne — Garage Auto Racing"
              loading="lazy"
            />
          </figure>
          <div>
            <div className="section-head" style={{ marginBottom: 0 }}>
              <span className="kicker">L’Atelier</span>
              <h2>Une mécanique d’ingénieur, une passion transmise</h2>
              <p>{theme.atelierText}</p>
            </div>
            <div className="check-list">
              <div className="check-item">
                <CheckCircle2 size={22} />
                <span><strong>47 ans d’expérience</strong> — trois générations de mécaniciens au service de l’automobile sportive.</span>
              </div>
              <div className="check-item">
                <CheckCircle2 size={22} />
                <span><strong>Ingénierie mécanique</strong> — diagnostic approfondi et mise au point jusqu’au moindre détail.</span>
              </div>
              <div className="check-item">
                <CheckCircle2 size={22} />
                <span><strong>Fabrication de pièces</strong> — tournage et fraisage de précision dans notre atelier.</span>
              </div>
              <div className="check-item">
                <CheckCircle2 size={22} />
                <span><strong>Spécialiste Porsche</strong> — des modèles aircooled aux motorisations modernes.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Avis clients (après l'atelier) ---------- */}
      <GoogleReviewsSection id="avis" title="La confiance des Porschistes & Collectionneurs" />

      {/* ---------- Prestations ---------- */}
      <section className="section section-metal" id="prestations">
        <div className="container">
          <div className="section-head center">
            <span className="kicker">Nos Prestations</span>
            <h2>Quatre savoir-faire, un seul atelier</h2>
            <p>
              Cliquez sur une catégorie pour découvrir en détail ce que nous faisons
              pour votre véhicule.
            </p>
          </div>
          <div className="cat-grid">
            {SERVICES.map((s) => (
              <button type="button" className="cat-card" key={s.title} onClick={() => setSelected(s)}>
                <span className="cat-icon">
                  <s.icon size={26} />
                </span>
                <h3>{s.title}</h3>
                <p>{s.intro}</p>
                <span className="cat-more">Voir le détail <ChevronRight size={16} style={{ verticalAlign: '-3px' }} /></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Pièces & Smart ---------- */}
      <section className="section">
        <div className="container split">
          <div>
            <div className="section-head" style={{ marginBottom: 0 }}>
              <span className="kicker">Pièces & Smart</span>
              <h2>Pièces sportives en stock, Smart au petit soin</h2>
              <p>
                Vente et échange standard de pièces mécaniques sportives, avec reprise de
                votre pièce usagée. Et parce qu’elles le méritent aussi, nous prenons soin
                de toutes les générations de Smart.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 32 }}>
              <Link to="/boutique" className="btn btn-dark">
                Voir nos pièces auto
              </Link>
              <a href={`tel:${GARAGE.phones[1].replace(/\s/g, '')}`} className="btn btn-outline">
                {GARAGE.phones[1]}
              </a>
            </div>
          </div>
          <figure className="split-figure" style={{ margin: 0 }}>
            <img
              src={theme.specialitesImage}
              alt="Smart au Garage Auto Racing"
              loading="lazy"
            />
          </figure>
        </div>
      </section>

      {/* ---------- Expertise & Valeur Agréée ---------- */}
      <section className="section section-black" id="expertise">
        <div className="container split">
          <div>
            <span className="kicker" style={{ color: '#d8b75c' }}>Expertise & Valeur Agréée</span>
            <h2 style={{ color: '#fff', fontSize: 'clamp(30px, 4vw, 46px)', margin: '0 0 18px' }}>
              47 ans d’ingénierie mécanique, reconnus par les assurances
            </h2>
            <p style={{ fontSize: 19, lineHeight: 1.7, color: '#c9cbcf' }}>
              Depuis 1979, notre atelier conjugue un savoir-faire d’ingénieur —
              <strong style={{ color: '#fff' }}> tournage, fraisage, rectification</strong> de
              pièces dans nos ateliers — et un accompagnement officiel des collectionneurs :
              <strong style={{ color: '#fff' }}> expertise judiciaire et valeur agréée</strong> pour
              l’immatriculation de collection et l’assurance de votre véhicule.
            </p>
            <div className="check-list">
              <div className="check-item" style={{ color: '#c9cbcf' }}>
                <CheckCircle2 size={22} style={{ color: '#d8b75c' }} />
                <span><strong style={{ color: '#fff' }}>Expertise judiciaire</strong> — rapport d’expert reconnu en cas de litige ou de sinistre.</span>
              </div>
              <div className="check-item" style={{ color: '#c9cbcf' }}>
                <CheckCircle2 size={22} style={{ color: '#d8b75c' }} />
                <span><strong style={{ color: '#fff' }}>Valeur agréée</strong> — évaluation officielle de votre Porsche auprès des assurances et organisme de collection.</span>
              </div>
              <div className="check-item" style={{ color: '#c9cbcf' }}>
                <CheckCircle2 size={22} style={{ color: '#d8b75c' }} />
                <span><strong style={{ color: '#fff' }}>Usinage de précision</strong> — pièces introuvables refaites à l’identique dans notre atelier.</span>
              </div>
            </div>
            <div style={{ marginTop: 34 }}>
              <Link to="/diagnostic" className="btn btn-primary">
                Demander une expertise
              </Link>
            </div>
          </div>
          <figure className="split-figure" style={{ margin: 0 }}>
            <img
              src={theme.atelierImage}
              alt="Porsche de collection — Garage Auto Racing"
              loading="lazy"
            />
          </figure>
        </div>
      </section>

      {/* ---------- CTA final ---------- */}
      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>Un projet, une panne, une Porsche à restaurer ?</h2>
              <p>Parlez-nous de votre véhicule : réponse rapide, devis gratuit.</p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => goToSection(navigate, location, 'atelier')}
              style={{ background: '#fff', color: 'var(--black)' }}
            >
              Découvrir l’atelier
            </button>
          </div>
        </div>
      </section>

      {/* ---------- Modale prestation ---------- */}
      {selected && (
        <div className="drawer-overlay" onClick={() => setSelected(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-label={`Détails : ${selected.title}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <h3>{selected.title}</h3>
              <button type="button" className="icon-btn" aria-label="Fermer" onClick={() => setSelected(null)}>
                <X size={20} />
              </button>
            </div>
            <p className="modal-intro">{selected.intro}</p>
            <div className="service-list">
              {selected.items.map((item) => (
                <div className="service-row" key={item}>{item}</div>
              ))}
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => { setSelected(null); navigate('/devis') }}
              >
                Demander un devis
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setSelected(null)}>
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
