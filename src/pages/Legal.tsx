import { Link, useParams } from 'react-router-dom'
import { GARAGE } from '../data/constants'

type Section = { title: string; lines: string[] }

const LEGAL_DOCS: Record<string, { title: string; sections: Section[] }> = {
  'mentions-legales': {
    title: 'Mentions Légales',
    sections: [
      {
        title: 'Éditeur du site',
        lines: [
          `Garage Auto Racing — ${GARAGE.name === '' ? '' : 'R. Bertaiola'}`,
          `${GARAGE.address}`,
          `Téléphone : ${GARAGE.phones[0]} — ${GARAGE.phones[1]}`,
          `Email : ${GARAGE.email}`,
        ],
      },
      {
        title: 'Informations légales',
        lines: [
          'SIREN : 323 615 344 — R.C.S. Marseille',
          'SIRET : 323 615 344 00013',
          'Code APE : 4520A (Entretien et réparation de véhicules automobiles légers)',
          'Forme juridique : entreprise individuelle',
          'TVA : régime applicable selon l’activité, TVA à 20 % sur les prestations taxables',
        ],
      },
      {
        title: 'Hébergement',
        lines: [
          'Ce site est hébergé par la plateforme Bolt (site hébergé dans le cloud européen).',
          'Pour toute question relative au site, contactez le garage par téléphone ou email.',
        ],
      },
      {
        title: 'Propriété intellectuelle',
        lines: [
          'L’ensemble des contenus de ce site (textes, visuels, logo) est la propriété du Garage Auto Racing, sauf mention contraire.',
          'Toute reproduction sans autorisation est interdite.',
        ],
      },
    ],
  },
  cgv: {
    title: 'Conditions Générales de Vente (CGV)',
    sections: [
      {
        title: '1. Objet',
        lines: [
          'Les présentes conditions régissent les ventes de pièces automobiles réalisées sur ce site (boutique en ligne avec retrait au garage ou livraison) ainsi que les prestations d’entretien et de réparation réalisées à l’atelier.',
          'Toute commande implique l’acceptation sans réserve des présentes CGV.',
        ],
      },
      {
        title: '2. Prix',
        lines: [
          'Les prix sont indiqués en euros, toutes taxes comprises sauf mention contraire.',
          'Les pièces affichées « Prix sur demande » font l’objet d’un devis personnalisé, gratuit et sans engagement.',
          'Les codes promotionnels (par exemple PORSCHE10 ou FIDELITE15) s’appliquent au moment de la commande et ne sont pas cumulables entre eux.',
        ],
      },
      {
        title: '3. Commande et disponibilité',
        lines: [
          'Chaque pièce mécanique étant spécifique (en stock, sur commande ou à démonter en atelier), les délais d’expédition ou de mise à disposition au garage varient selon la commande. Le délai exact est confirmé par l’équipe dès validation.',
          'Une commande n’est définitive qu’après confirmation par un membre de l’équipe, qui vous rappelle pour organiser le retrait, la livraison ou le règlement.',
        ],
      },
      {
        title: '4. Retrait et livraison',
        lines: [
          'Retrait gratuit au garage : 223 Boulevard Volaire, 13821 La Penne-sur-Huveaune.',
          'Livraison à domicile : offerte à partir de 500 € d’achat, sinon 29,00 € de frais de port.',
        ],
      },
      {
        title: '5. Paiement',
        lines: [
          'Le règlement s’effectue au garage ou lors de l’échange avec l’équipe (carte bancaire, espèces, virement).',
          'Pour les travaux à l’atelier, un acompte peut être demandé avant le démarrage des réparations ; le solde est réglé à la restitution du véhicule.',
        ],
      },
      {
        title: '6. Garanties',
        lines: [
          'Les pièces vendues bénéficient de la garantie légale de conformité et de la garantie des vices cachés, dans les conditions du Code de la consommation.',
          'Les réparations réalisées à l’atelier bénéficient d’une garantie sur les pièces posées et la main-d’œuvre, selon les usages de la profession.',
        ],
      },
      {
        title: '7. Droit de rétractation',
        lines: [
          'Conformément à la loi, vous disposez de 14 jours pour vous rétracter sur une vente à distance de pièce non altérée.',
          'Ce délai ne s’applique pas aux pièces préparées sur commande spécifique ni aux prestations de services déjà exécutées.',
        ],
      },
      {
        title: '8. Litiges',
        lines: [
          'Les présentes CGV sont soumises au droit français.',
          'En cas de litige, une solution amiable sera recherchée en priorité ; à défaut, les tribunaux français seront compétents.',
        ],
      },
    ],
  },
  confidentialite: {
    title: 'Politique de Confidentialité (RGPD)',
    sections: [
      {
        title: 'Responsable du traitement',
        lines: [
          `Garage Auto Racing — ${GARAGE.address} — ${GARAGE.phones[0]} — ${GARAGE.email}`,
        ],
      },
      {
        title: 'Données collectées',
        lines: [
          'Formulaire de devis et de rendez-vous : nom, téléphone, modèle de véhicule et besoin exprimé.',
          'Commandes de pièces : nom, téléphone, choix de retrait ou livraison.',
          'Comptes membres du forum : pseudo, email, avatar et voitures déclarées (garage virtuel).',
          'Avis clients : nom, véhicule et texte de l’avis.',
        ],
      },
      {
        title: 'Finalités',
        lines: [
          'Vos données servent uniquement à répondre à vos demandes, traiter vos commandes, publier les contenus du forum et gérer la relation client.',
          'Elles ne sont ni vendues, ni transmises à des tiers à des fins commerciales.',
        ],
      },
      {
        title: 'Durée de conservation',
        lines: [
          'Les demandes de devis et rendez-vous sont conservées le temps du suivi commercial.',
          'Les comptes membres sont conservés tant que le compte est actif ; vous pouvez demander sa suppression à tout moment.',
        ],
      },
      {
        title: 'Vos droits',
        lines: [
          'Conformément au RGPD, vous disposez d’un droit d’accès, de rectification, d’effacement et de portabilité de vos données.',
          `Pour exercer ces droits, contactez-nous par email à ${GARAGE.email} ou par téléphone au ${GARAGE.phones[0]}.`,
        ],
      },
      {
        title: 'Cookies',
        lines: [
          'Ce site n’utilise pas de cookies publicitaires. Seuls des stockages techniques nécessaires (panier, session de connexion) sont utilisés.',
        ],
      },
    ],
  },
}

export default function Legal() {
  const { doc } = useParams<{ doc: string }>()
  const data = doc ? LEGAL_DOCS[doc] : undefined

  if (!data) {
    return (
      <section className="section-tight">
        <div className="container">
          <div className="empty-box">
            <p>Page introuvable.</p>
            <Link to="/" className="btn btn-outline btn-sm">Retour à l’accueil</Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="kicker">Informations</span>
          <h1>{data.title}</h1>
        </div>
      </section>
      <section className="section-tight">
        <div className="container legal-doc">
          {data.sections.map((s) => (
            <article className="legal-card" key={s.title}>
              <h2>{s.title}</h2>
              {s.lines.map((l, i) => (
                <p key={i}>{l}</p>
              ))}
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
