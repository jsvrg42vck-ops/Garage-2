import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { CalendarCheck, Menu, Phone, ShoppingBag, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { GARAGE } from '../data/constants'
import CartDrawer from './CartDrawer'
import Logo from './Logo'

type NavItem = { label: string; kind: 'scroll'; target: string } | { label: string; kind: 'route'; to: string }

const LINKS: NavItem[] = [
  { label: "L'Atelier", kind: 'scroll', target: 'atelier' },
  { label: 'Catalogue Pièces', kind: 'route', to: '/boutique' },
  { label: 'Diagnostic & RDV', kind: 'route', to: '/diagnostic' },
  { label: 'Forum & Entraide', kind: 'route', to: '/forum' },
  { label: 'Avis', kind: 'scroll', target: 'avis' },
]

export function goToSection(navigate: ReturnType<typeof useNavigate>, location: ReturnType<typeof useLocation>, target: string) {
  if (location.pathname === '/') {
    document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
  } else {
    navigate('/', { state: { scrollTo: target } })
  }
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { count, setOpen } = useCart()
  const location = useLocation()
  const navigate = useNavigate()

  const closeMobile = () => setMobileOpen(false)

  useEffect(() => {
    const target = (location.state as { scrollTo?: string } | null)?.scrollTo
    if (target) {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
      window.history.replaceState({}, '')
    }
  }, [location.state])

  const renderLinks = (mobile: boolean) =>
    LINKS.map((link) =>
      link.kind === 'scroll' ? (
        <button
          key={link.target}
          type="button"
          className={mobile ? 'mobile-link' : 'nav-link'}
          onClick={() => {
            closeMobile()
            goToSection(navigate, location, link.target)
          }}
        >
          {link.label}
        </button>
      ) : (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }: { isActive: boolean }) =>
            `${mobile ? 'mobile-link' : 'nav-link'}${isActive ? ' active' : ''}`
          }
          onClick={closeMobile}
        >
          {link.label}
        </NavLink>
      ),
    )

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand" onClick={closeMobile}>
            <Logo size={54} />
          </Link>

          <nav className="nav-links" aria-label="Navigation principale">{renderLinks(false)}</nav>

          <div className="nav-right">
            <a className="nav-phone" href={`tel:${GARAGE.phones[0].replace(/\s/g, '')}`}>
              <Phone size={20} /> {GARAGE.phones[0]}
            </a>
            <button
              type="button"
              className="icon-btn"
              aria-label="Ouvrir le panier"
              onClick={() => setOpen(true)}
              style={{ position: 'relative' }}
            >
              <ShoppingBag size={20} />
              {count > 0 && (
                <span
                  style={{
                    position: 'absolute', top: -7, right: -7, minWidth: 20, height: 20,
                    borderRadius: 999, background: 'var(--racing)', color: '#fff',
                    fontSize: 12, fontWeight: 700, display: 'inline-flex',
                    alignItems: 'center', justifyContent: 'center', padding: '0 5px',
                  }}
                >
                  {count}
                </span>
              )}
            </button>
            <button
              type="button"
              className="burger"
              aria-label="Ouvrir le menu"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="mobile-menu" aria-label="Navigation mobile">
            {renderLinks(true)}
            <a className="mobile-link" href={`tel:${GARAGE.phones[0].replace(/\s/g, '')}`} onClick={closeMobile}>
              Appeler le garage
            </a>
          </nav>
        )}
      </header>

      {/* Barre fixe mobile : 2 actions rapides */}
      <div className="mobile-action-bar" aria-label="Actions rapides">
        <a className="mab-call" href={`tel:${GARAGE.phones[0].replace(/\s/g, '')}`}>
          <Phone size={18} /> Appeler ({GARAGE.phones[0]})
        </a>
        <button
          type="button"
          className="mab-rdv"
          onClick={() => {
            closeMobile()
            navigate('/diagnostic')
          }}
        >
          <CalendarCheck size={18} /> Prendre RDV Atelier
        </button>
      </div>

      <CartDrawer />
    </>
  )
}
