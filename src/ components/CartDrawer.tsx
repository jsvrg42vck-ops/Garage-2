import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Minus,
  Printer,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { DELIVERY_NOTE, GARAGE } from '../data/constants'
import { createInvoice, fetchPromo, nextInvoiceNumber, type Invoice } from '../lib/api'

type Fulfillment = 'retrait' | 'livraison'

const LOYALTY_THRESHOLD = 500
const PROMO_CODES: Record<string, number> = {
  PORSCHE10: 10,
  FIDELITE15: 15,
}

const eur = (n: number) => `${n.toFixed(2).replace('.', ',')} €`

export default function CartDrawer() {
  const { lines, subtotal, count, isOpen, setOpen, remove, clear } = useCart()
  const [step, setStep] = useState<'panier' | 'commande' | 'confirme'>('panier')
  const [fulfillment, setFulfillment] = useState<Fulfillment>('retrait')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [codeInput, setCodeInput] = useState('')
  const [appliedCode, setAppliedCode] = useState<{ code: string; percent: number } | null>(null)
  const [codeError, setCodeError] = useState('')
  const [cgvChecked, setCgvChecked] = useState(false)
  const [promo, setPromo] = useState<{ text: string; percent: number | null } | null>(null)
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (!isOpen || promo) return
    fetchPromo()
      .then(setPromo)
      .catch(() => setPromo({ text: '', percent: null }))
  }, [isOpen, promo])

  if (!isOpen) return null

  const close = () => {
    setOpen(false)
    if (step === 'confirme') reset()
  }

  const reset = () => {
    setStep('panier')
    setFulfillment('retrait')
    setName('')
    setPhone('')
    setCodeInput('')
    setAppliedCode(null)
    setCodeError('')
    setCgvChecked(false)
    setInvoice(null)
  }

  const sitePromoPercent = promo?.text?.trim() ? promo.percent ?? 0 : 0
  const codePercent = appliedCode?.percent ?? 0
  const bestPercent = Math.max(sitePromoPercent, codePercent)
  const activeLabel =
    codePercent >= sitePromoPercent && appliedCode
      ? `Code ${appliedCode.code}`
      : sitePromoPercent > 0
        ? 'Promotion du moment'
        : ''

  const discount = subtotal * (bestPercent / 100)
  const afterDiscount = subtotal - discount
  const shipping = fulfillment === 'livraison' && afterDiscount < LOYALTY_THRESHOLD ? 29 : 0
  const total = afterDiscount + shipping
  const remainingForLoyalty = Math.max(0, LOYALTY_THRESHOLD - afterDiscount)
  const loyaltyProgress = Math.min(100, (afterDiscount / LOYALTY_THRESHOLD) * 100)

  const applyCode = () => {
    const code = codeInput.trim().toUpperCase()
    if (!code) return
    const percent = PROMO_CODES[code]
    if (percent) {
      setAppliedCode({ code, percent })
      setCodeError('')
    } else {
      setAppliedCode(null)
      setCodeError('Code non reconnu. Vérifiez la saisie (ex. : PORSCHE10).')
    }
  }

  const submitOrder = async () => {
    if (!name.trim() || !phone.trim() || sending) return
    setSending(true)
    try {
      const items = lines.map((l) => ({
        qty: l.qty,
        label: `${l.part.title} (Réf. ${l.part.reference})`,
        unitPrice: l.part.price ?? 0,
      }))
      const created = await createInvoice({
        number: await nextInvoiceNumber(),
        type: 'facture',
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        plate: '',
        items,
        discount_percent: bestPercent,
        deposit: 0,
      })
      setInvoice(created)
      setStep('confirme')
      clear()
    } catch {
      setInvoice(null)
      setStep('confirme')
      clear()
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="drawer-overlay" onClick={close}>
      <aside
        className="drawer"
        role="dialog"
        aria-label="Panier"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-head">
          <h3>
            <ShoppingBag size={20} /> Votre panier
          </h3>
          <button type="button" className="icon-btn" aria-label="Fermer le panier" onClick={close}>
            <X size={20} />
          </button>
        </div>

        {step === 'panier' && (
          <>
            {count === 0 ? (
              <div className="drawer-empty">
                <ShoppingBag size={40} />
                <p>Votre panier est vide.</p>
                <Link to="/boutique" className="btn btn-primary btn-sm" onClick={close}>
                  Voir la boutique
                </Link>
              </div>
            ) : (
              <>
                <div className="drawer-lines">
                  {promo?.text?.trim() && (
                    <div className="promo-band" role="status">
                      <Tag size={18} />
                      <span>
                        <strong>{promo.text}</strong>
                        {promo.percent ? ` — ${promo.percent} % de remise appliquée ci-dessous` : ''}
                      </span>
                    </div>
                  )}
                  <div className="delivery-note" style={{ margin: '16px 0 4px' }}>
                    <Truck size={20} />
                    <span>
                      <strong>Livraison & Délais :</strong>{' '}
                      {DELIVERY_NOTE.replace('Livraison & Délais : ', '')}
                    </span>
                  </div>
                  {lines.map((l) => (
                    <div className="cart-line" key={l.part.id}>
                      <img src={l.part.image} alt="" />
                      <div className="cart-line-info">
                        <strong>{l.part.title}</strong>
                        <span>
                          Réf. {l.part.reference} —{' '}
                          {l.part.price === null ? 'Prix sur demande' : `${eur(l.part.price)} l'unité`}
                        </span>
                        <div className="cart-line-qty">
                          <button
                            type="button"
                            className="icon-btn sm"
                            aria-label="Retirer un exemplaire"
                            onClick={() => remove(l.part.id)}
                          >
                            <Minus size={14} />
                          </button>
                          <span>Quantité : {l.qty}</span>
                          <button
                            type="button"
                            className="icon-btn sm"
                            aria-label="Retirer l'article"
                            onClick={() => remove(l.part.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="cart-line-total">
                        {eur(l.qty * (l.part.price ?? 0))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="drawer-footer">
                  <div className="loyalty-box">
                    <div className="loyalty-head">
                      <strong>
                        {remainingForLoyalty > 0
                          ? `Plus que ${eur(remainingForLoyalty)} pour débloquer -10 % ou votre Vidange Atelier Offerte`
                          : 'Bravo : -10 % ou Vidange Atelier Offerte débloqués !'}
                      </strong>
                    </div>
                    <div className="loyalty-track" role="progressbar" aria-valuenow={Math.round(loyaltyProgress)} aria-valuemin={0} aria-valuemax={100}>
                      <div className="loyalty-fill" style={{ width: `${loyaltyProgress}%` }} />
                    </div>
                  </div>

                  <div className="promo-code-row">
                    <input
                      aria-label="Code promotionnel"
                      placeholder="Code promo (ex. : PORSCHE10)"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                    />
                    <button type="button" className="btn btn-outline btn-sm" onClick={applyCode}>
                      Appliquer
                    </button>
                  </div>
                  {appliedCode && <p className="code-ok">Code {appliedCode.code} appliqué : -{appliedCode.percent} %</p>}
                  {codeError && <p className="code-ko">{codeError}</p>}

                  <div className="cart-total-row">
                    <span>Sous-total</span>
                    <strong>{eur(subtotal)}</strong>
                  </div>
                  {discount > 0 && (
                    <div className="cart-total-row discount">
                      <span>Remise ({activeLabel} — {bestPercent} %)</span>
                      <strong>-{eur(discount)}</strong>
                    </div>
                  )}
                  <div className="cart-total-row">
                    <span>Total</span>
                    <strong>{eur(afterDiscount)}</strong>
                  </div>
                  <button type="button" className="btn btn-dark" onClick={() => setStep('commande')}>
                    Passer la commande
                  </button>
                  <button
                    type="button"
                    className="link-danger"
                    onClick={() => {
                      clear()
                      reset()
                    }}
                  >
                    Vider le panier
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {step === 'commande' && (
          <form
            className="drawer-form"
            onSubmit={(e) => {
              e.preventDefault()
              void submitOrder()
            }}
          >
            <h4>Finaliser la commande</h4>
            <div className="field">
              <label htmlFor="cmd-nom">Nom et prénom</label>
              <input
                id="cmd-nom"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex. : Jean Dupont"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="cmd-tel">Téléphone</label>
              <input
                id="cmd-tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ex. : 06 12 34 56 78"
                required
              />
            </div>

            <div className="fulfillment">
              <button
                type="button"
                className={fulfillment === 'retrait' ? 'fulfill-card selected' : 'fulfill-card'}
                onClick={() => setFulfillment('retrait')}
              >
                <strong>Retrait gratuit au garage</strong>
                <span>{GARAGE.address}</span>
              </button>
              <button
                type="button"
                className={fulfillment === 'livraison' ? 'fulfill-card selected' : 'fulfill-card'}
                onClick={() => setFulfillment('livraison')}
              >
                <strong>
                  <Truck size={15} /> Livraison
                </strong>
                <span>
                  {afterDiscount < LOYALTY_THRESHOLD
                    ? 'Frais de port : 29,00 €'
                    : 'Offerte (commande de 500 € et plus)'}
                </span>
              </button>
            </div>

            <div className="cart-total-row">
              <span>Total à régler</span>
              <strong>{eur(total)}</strong>
            </div>

            <label className="cgv-check">
              <input
                type="checkbox"
                checked={cgvChecked}
                onChange={(e) => setCgvChecked(e.target.checked)}
              />
              <span>
                J’accepte les <Link to="/legal/cgv" target="_blank">Conditions Générales de Vente</Link> *
              </span>
            </label>

            <button
              type="submit"
              className="btn btn-dark"
              disabled={!name.trim() || !phone.trim() || !cgvChecked || sending}
            >
              {sending ? 'Enregistrement…' : 'Confirmer la commande'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => setStep('panier')}>
              Retour au panier
            </button>
            <p className="drawer-note">
              Simulation de commande : un membre de l'équipe vous rappelle pour le règlement.
            </p>
          </form>
        )}

        {step === 'confirme' && (
          <div className="drawer-confirm">
            <CheckCircle2 size={48} className="confirm-icon" />
            <h4>Commande confirmée !</h4>
            <p>
              Merci {name.trim()}. Nous vous rappelons au {phone.trim()} pour valider le retrait
              {fulfillment === 'livraison' ? ' ou organiser la livraison' : ' au garage'}.
            </p>
            {invoice && (
              <div className="invoice-mini">
                <strong>{invoice.number}</strong>
                <span>
                  {lines.length === 0 && invoice.items.length > 0
                    ? `${invoice.items.reduce((s, i) => s + i.qty, 0)} article(s) — total ${eur(
                        invoice.items.reduce((s, i) => s + i.qty * i.unitPrice, 0) *
                          (1 - invoice.discount_percent / 100),
                      )}`
                    : ''}
                </span>
              </div>
            )}
            <button
              type="button"
              className="btn btn-outline btn-block"
              onClick={() => window.print()}
            >
              <Printer size={18} /> Imprimer / Télécharger en PDF
            </button>
            <button type="button" className="btn btn-dark" onClick={close}>
              Fermer
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
