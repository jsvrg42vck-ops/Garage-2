import { useRef, useState, type ChangeEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Car,
  CheckCircle2,
  ClipboardCheck,
  ImagePlus,
  Phone,
  Wrench,
  X,
} from 'lucide-react'
import { GARAGE } from '../data/constants'
import { submitBooking } from '../lib/api'
import { compressImage } from '../lib/image'
import { GoogleReviewsSection } from '../components/Reviews'

const MARQUES = ['Porsche', 'Smart', 'Allemande (Audi, BMW, Mercedes…)', 'Collection', 'Autre'] as const
const MOTORISATIONS = ['Essence', 'Diesel', 'Hybride'] as const

const INTERVENTIONS = [
  'Entretien / Vidange',
  'Diagnostic panne moteur',
  'Freinage / Liaison au sol',
  'Boîte / Embrayage',
  'Restauration complète (mécanique, carrosserie, sellerie)',
  'Optimisation moteur',
  'Contrôle technique',
  'Expertise judiciaire / Valeur agréée',
] as const

const SYMPTOMES = [
  'Bruit anormal',
  'Voyant allumé',
  'Fuite',
  'Perte de puissance',
  'Véhicule immobilisé',
  'Véhicule roulant',
] as const

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'] as const

type Photos = { dataUrl: string; name: string }[]

const STEPS = [
  { title: 'Votre véhicule', icon: Car },
  { title: 'Intervention', icon: Wrench },
  { title: 'Symptômes', icon: ClipboardCheck },
  { title: 'Rendez-vous', icon: CalendarCheck },
]

export default function Diagnostic() {
  const [step, setStep] = useState(0)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  // Étape 1 — véhicule
  const [marque, setMarque] = useState<(typeof MARQUES)[number]>('Porsche')
  const [modele, setModele] = useState('')
  const [annee, setAnnee] = useState('')
  const [km, setKm] = useState('')
  const [immat, setImmat] = useState('')
  const [motorisation, setMotorisation] = useState<(typeof MOTORISATIONS)[number]>('Essence')

  // Étape 2 — interventions
  const [checks, setChecks] = useState<string[]>([])

  // Étape 3 — symptômes
  const [symptomes, setSymptomes] = useState<string[]>([])
  const [details, setDetails] = useState('')
  const [photos, setPhotos] = useState<Photos>([])
  const fileRef = useRef<HTMLInputElement>(null)

  // Étape 4 — RDV
  const [creneau, setCreneau] = useState<'Matin' | 'Après-midi'>('Matin')
  const [jours, setJours] = useState<string[]>([])
  const [nom, setNom] = useState('')
  const [tel, setTel] = useState('')
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)

  const toggle = (list: string[], setList: (v: string[]) => void, value: string) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }

  const onPhotosChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 3)
    const loaded: Photos = []
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue
      try {
        loaded.push({ dataUrl: await compressImage(file), name: file.name })
      } catch {
        // image illisible : ignorée
      }
    }
    setPhotos((prev) => [...prev, ...loaded].slice(0, 3))
  }

  const next = async () => {
    setError('')
    if (step === 0) {
      if (!modele.trim() || !annee.trim() || !km.trim()) {
        setError('Merci de renseigner le modèle, l’année et le kilométrage.')
        return
      }
    }
    if (step === 1 && checks.length === 0) {
      setError('Cochez au moins une intervention souhaitée.')
      return
    }
    if (step === 3) {
      if (!nom.trim() || !tel.trim() || !email.trim()) {
        setError('Merci de renseigner votre nom, téléphone et email.')
        return
      }
      setSending(true)
      setError('')
      try {
        await submitBooking({
          marque,
          modele: modele.trim(),
          annee: annee.trim(),
          km: km.trim(),
          immat: immat.trim(),
          motorisation,
          interventions: checks,
          symptomes,
          details: details.trim(),
          photos: photos.map((p) => p.dataUrl),
          creneau,
          jours,
          nom: nom.trim(),
          tel: tel.trim(),
          email: email.trim(),
        })
        setSent(true)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } catch {
        setError('L’envoi a échoué. Vérifiez votre connexion et réessayez, ou appelez-nous.')
      } finally {
        setSending(false)
      }
      return
    }
    setStep((s) => Math.min(s + 1, 3))
  }

  const back = () => {
    setError('')
    setStep((s) => Math.max(s - 1, 0))
  }

  if (sent) {
    return (
      <>
        <section className="page-hero">
          <div className="container">
            <span className="kicker">Diagnostic & RDV Atelier</span>
            <h1>Demande envoyée</h1>
          </div>
        </section>
        <section className="section-tight" style={{ paddingTop: 56, paddingBottom: 96 }}>
          <div className="container" style={{ maxWidth: 760 }}>
            <div className="success-box recap-card">
              <CheckCircle2 size={30} />
              <div style={{ flex: 1 }}>
                <strong style={{ color: 'var(--ink)' }}>Merci {nom.trim()}, votre demande est bien enregistrée.</strong>
                <p style={{ marginTop: 10 }}>
                  Notre atelier vous rappelle au {tel.trim()} pour confirmer le créneau
                  {' '}{creneau.toLowerCase()}{' '}({jours.length > 0 ? jours.join(', ') : 'jour ouvré au plus tôt'}).
                </p>
                <div className="recap-box">
                  <strong>Récapitulatif de votre demande</strong>
                  <ul>
                    <li><span>Véhicule</span><strong>{marque} {modele.trim()} — {annee.trim()} — {km.trim()} km — {motorisation}{immat.trim() ? ` — ${immat.trim().toUpperCase()}` : ''}</strong></li>
                    <li><span>Interventions</span><strong>{checks.join(' · ')}</strong></li>
                    <li><span>Symptômes</span><strong>{symptomes.length > 0 ? symptomes.join(' · ') : 'Non précisé'}</strong></li>
                    {details.trim() && <li><span>Précisions</span><strong>{details.trim()}</strong></li>}
                    <li><span>Photos jointes</span><strong>{photos.length > 0 ? `${photos.length} photo(s)` : 'Aucune'}</strong></li>
                  </ul>
                </div>
                <p style={{ marginTop: 14 }}>
                  Pour une urgence, appelez-nous au {GARAGE.phones[0]}.
                </p>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ marginTop: 18 }}
                  onClick={() => {
                    setSent(false)
                    setStep(0)
                  }}
                >
                  Faire une autre demande
                </button>
              </div>
            </div>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="kicker">Diagnostic & RDV Atelier</span>
          <h1>Confiez-nous votre voiture</h1>
          <p>
            Ce formulaire guidé prépare l’intervention : en quelques étapes, notre atelier
            connaît votre véhicule, la panne et le créneau qui vous convient. Gain de temps garanti.
          </p>
        </div>
      </section>

      <section className="section-tight" style={{ paddingTop: 48, paddingBottom: 96 }}>
        <div className="container" style={{ maxWidth: 860 }}>
          {/* ---------- Fil d'étapes ---------- */}
          <ol className="steps-track" aria-label="Étapes du formulaire">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className={`step-node${i === step ? ' current' : ''}${i < step ? ' done' : ''}`}
                aria-current={i === step ? 'step' : undefined}
              >
                <span className="step-dot"><s.icon size={19} /></span>
                <span className="step-label">{s.title}</span>
              </li>
            ))}
          </ol>

          <form className="form-card wizard-card" onSubmit={(e) => { e.preventDefault(); void next() }}>
            {/* ---------- Étape 1 : véhicule ---------- */}
            {step === 0 && (
              <fieldset className="wizard-pane" style={{ border: 'none', padding: 0, margin: 0 }}>
                <legend className="wizard-title">Votre véhicule</legend>
                <div className="form-row">
                  <div className="field">
                    <label htmlFor="d-marque">Marque</label>
                    <select
                      id="d-marque"
                      value={marque}
                      onChange={(e) => setMarque(e.target.value as (typeof MARQUES)[number])}
                    >
                      {MARQUES.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="d-motor">Motorisation</label>
                    <select
                      id="d-motor"
                      value={motorisation}
                      onChange={(e) => setMotorisation(e.target.value as (typeof MOTORISATIONS)[number])}
                    >
                      {MOTORISATIONS.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="d-modele">Modèle précis *</label>
                  <input
                    id="d-modele"
                    value={modele}
                    onChange={(e) => setModele(e.target.value)}
                    placeholder="Ex. : Porsche 911 Carrera 3.2"
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="field">
                    <label htmlFor="d-annee">Année de mise en circulation *</label>
                    <input
                      id="d-annee"
                      value={annee}
                      onChange={(e) => setAnnee(e.target.value)}
                      inputMode="numeric"
                      placeholder="Ex. : 1987"
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="d-km">Kilométrage approximatif *</label>
                    <input
                      id="d-km"
                      value={km}
                      onChange={(e) => setKm(e.target.value)}
                      inputMode="numeric"
                      placeholder="Ex. : 120 000"
                      required
                    />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="d-immat">Immatriculation (facultatif)</label>
                  <input
                    id="d-immat"
                    value={immat}
                    onChange={(e) => setImmat(e.target.value)}
                    placeholder="Ex. : AB-123-CD"
                  />
                </div>
              </fieldset>
            )}

            {/* ---------- Étape 2 : interventions ---------- */}
            {step === 1 && (
              <fieldset className="wizard-pane" style={{ border: 'none', padding: 0, margin: 0 }}>
                <legend className="wizard-title">Type d'intervention souhaitée</legend>
                <p className="wizard-hint">Cochez tout ce qui correspond à votre besoin.</p>
                <div className="check-grid">
                  {INTERVENTIONS.map((it) => (
                    <label key={it} className={`check-tile${checks.includes(it) ? ' selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={checks.includes(it)}
                        onChange={() => toggle(checks, setChecks, it)}
                      />
                      <CheckCircle2 size={20} className="check-tile-icon" />
                      <span>{it}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {/* ---------- Étape 3 : symptômes ---------- */}
            {step === 2 && (
              <fieldset className="wizard-pane" style={{ border: 'none', padding: 0, margin: 0 }}>
                <legend className="wizard-title">Décrivez le problème</legend>
                <p className="wizard-hint">Sélectionnez les symptômes observés.</p>
                <div className="check-grid">
                  {SYMPTOMES.map((s) => (
                    <label key={s} className={`check-tile${symptomes.includes(s) ? ' selected' : ''}`}>
                      <input
                        type="checkbox"
                        checked={symptomes.includes(s)}
                        onChange={() => toggle(symptomes, setSymptomes, s)}
                      />
                      <CheckCircle2 size={20} className="check-tile-icon" />
                      <span>{s}</span>
                    </label>
                  ))}
                </div>
                <div className="field" style={{ marginTop: 22 }}>
                  <label htmlFor="d-details">Précisions (bruit, circonstances, fréquence…)</label>
                  <textarea
                    id="d-details"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Ex. : claquement à froid côté droit, surtout en démarrant le matin…"
                  />
                </div>
                <div className="field" style={{ marginTop: 8 }}>
                  <label>Photos du problème ou de la carte grise (3 maximum)</label>
                  <div
                    className="photo-drop"
                    onClick={() => fileRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && fileRef.current?.click()}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                      <ImagePlus size={18} /> Ajouter des photos depuis l’appareil
                    </span>
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    style={{ display: 'none' }}
                    onChange={onPhotosChange}
                  />
                  {photos.length > 0 && (
                    <div className="photo-thumbs">
                      {photos.map((p, i) => (
                        <span className="photo-thumb" key={`${p.name}-${i}`}>
                          <img src={p.dataUrl} alt={`Photo ${i + 1}`} />
                          <button
                            type="button"
                            className="photo-remove"
                            aria-label={`Retirer la photo ${i + 1}`}
                            onClick={() => setPhotos(photos.filter((_, j) => j !== i))}
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </fieldset>
            )}

            {/* ---------- Étape 4 : rendez-vous ---------- */}
            {step === 3 && (
              <fieldset className="wizard-pane" style={{ border: 'none', padding: 0, margin: 0 }}>
                <legend className="wizard-title">Votre rendez-vous</legend>
                <div className="field">
                  <label>Créneau souhaité</label>
                  <div className="check-grid cols-2">
                    {(['Matin', 'Après-midi'] as const).map((c) => (
                      <label key={c} className={`check-tile${creneau === c ? ' selected' : ''}`}>
                        <input
                          type="radio"
                          name="creneau"
                          checked={creneau === c}
                          onChange={() => setCreneau(c)}
                        />
                        <CheckCircle2 size={20} className="check-tile-icon" />
                        <span>{c}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="field">
                  <label>Jours préférés (facultatif)</label>
                  <div className="check-grid cols-2">
                    {JOURS.map((j) => (
                      <label key={j} className={`check-tile${jours.includes(j) ? ' selected' : ''}`}>
                        <input
                          type="checkbox"
                          checked={jours.includes(j)}
                          onChange={() => toggle(jours, setJours, j)}
                        />
                        <CheckCircle2 size={20} className="check-tile-icon" />
                        <span>{j}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="d-nom">Nom et prénom *</label>
                  <input id="d-nom" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex. : Jean Dupont" required />
                </div>
                <div className="form-row">
                  <div className="field">
                    <label htmlFor="d-tel">Téléphone *</label>
                    <input id="d-tel" value={tel} onChange={(e) => setTel(e.target.value)} type="tel" placeholder="Ex. : 06 12 34 56 78" required />
                  </div>
                  <div className="field">
                    <label htmlFor="d-email">Email *</label>
                    <input id="d-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Ex. : jean@exemple.fr" required />
                  </div>
                </div>
              </fieldset>
            )}

            {error && (
              <div className="form-error" role="alert">{error}</div>
            )}

            <div className="wizard-nav">
              {step > 0 ? (
                <button type="button" className="btn btn-outline" onClick={back}>
                  <ArrowLeft size={19} /> Retour
                </button>
              ) : <span />}
              <button type="button" className="btn btn-primary" onClick={next} disabled={sending}>
                {sending ? 'Envoi…' : step === 3 ? 'Envoyer ma demande' : 'Continuer'} {!sending && <ArrowRight size={19} />}
              </button>
            </div>
            <p className="drawer-note" style={{ textAlign: 'center' }}>
              Vos informations servent uniquement à préparer votre rendez-vous.
            </p>
          </form>

          <div className="delivery-note" style={{ marginTop: 36 }}>
            <Phone size={22} />
            <span>
              Vous préférez réserver par téléphone ? Appelez-nous au{' '}
              <a href={`tel:${GARAGE.phones[0].replace(/\s/g, '')}`} style={{ fontWeight: 700 }}>{GARAGE.phones[0]}</a>{' '}
              — du lundi au vendredi.
            </span>
          </div>
        </div>
      </section>

      <GoogleReviewsSection id="avis-atelier" title="La confiance des Porschistes & Collectionneurs" />
    </>
  )
}
