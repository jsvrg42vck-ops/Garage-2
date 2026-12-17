import { Mail, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GARAGE } from '../data/constants'
import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo size={58} variant="light" />
          <p>
            Spécialiste Porsche, véhicules de collection, prestige et Smart depuis 1979.
            Mécanique sportive et fabrication de pièces dans notre atelier.
          </p>
        </div>

        <div className="footer-col">
          <h4>Adresse</h4>
          <p>
            <MapPin size={16} style={{ verticalAlign: '-2px', marginRight: 7 }} />
            {GARAGE.address}
          </p>
          <p className="muted">Près de Marseille, axe Aubagne / A52</p>
        </div>

        <div className="footer-col">
          <h4>Horaires</h4>
          <p>{GARAGE.hours}</p>
          <p className="muted">Samedi et dimanche : fermé</p>
        </div>

        <div className="footer-col">
          <h4>Téléphones</h4>
          <p>
            <a href={`tel:${GARAGE.phones[0].replace(/\s/g, '')}`}>{GARAGE.phones[0]}</a>
          </p>
          <p>
            <a href={`tel:${GARAGE.phones[1].replace(/\s/g, '')}`}>{GARAGE.phones[1]}</a>
          </p>
          <p>
            <a href={`mailto:${GARAGE.email}`} className="footer-mail">
              <Mail size={15} /> {GARAGE.email}
            </a>
          </p>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Garage Auto Racing — Depuis 1979</span>
        <span className="footer-legal-links">
          <Link to="/legal/mentions-legales">Mentions Légales</Link>
          <Link to="/legal/cgv">CGV</Link>
          <Link to="/legal/confidentialite">Confidentialité (RGPD)</Link>
          <Link to="/admin">Admin</Link>
        </span>
      </div>
    </footer>
  )
}
