import { SectionKicker, WavyAccent } from '../ui/WavyAccent'
import { Reveal, RevealGroup, RevealItem } from '../ui/motion'

interface Partner {
  name: string
  role: string
  logo: string
}

const PARTNERS: Partner[] = [
  {
    name: 'Banque Mondiale',
    role: 'Bailleur institutionnel — dotation du fonds d’amorçage et appui structurel',
    logo: '/images/partners/banque-mondiale.svg',
  },
  {
    name: 'Union Européenne',
    role: 'Cofinancement des projets à fort impact social et transition écologique',
    logo: '/images/partners/union-europeenne.svg',
  },
  {
    name: 'Organisation Mondiale de la Santé (OMS)',
    role: 'Appui aux initiatives de santé communautaire et d’hygiène publique',
    logo: '/images/partners/oms.svg',
  },
  {
    name: 'Mastercard',
    role: 'Inclusion financière, autonomisation économique des jeunes et entrepreneuriat',
    logo: '/images/partners/mastercard.svg',
  },
  {
    name: 'Coopération Internationale',
    role: 'Appui technique, mobilité et suivi des indicateurs d’impact',
    logo: '/images/partners/cooperation-internationale.svg',
  },
]

function PartnerTile({ partner }: { partner: Partner }) {
  return (
    <RevealItem
      as="li"
      className="group flex flex-col justify-between gap-5 rounded-3xl bg-white p-6 transition hover:-translate-y-0.5"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ink-50 p-2.5">
          <img
            src={partner.logo}
            alt={partner.name}
            className="h-full w-full object-contain transition duration-200 group-hover:scale-105"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        </span>
      </div>
      <div>
        <h3 className="text-base font-extrabold tracking-[-0.02em] text-ink-900">
          {partner.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{partner.role}</p>
      </div>
    </RevealItem>
  )
}

export function Partners() {
  return (
    <section id="partenaires" className="scroll-mt-20 bg-ink-50">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <Reveal className="max-w-2xl">
          <SectionKicker index="05" label="Soutiens institutionnels" />
          <h2 className="mt-5 text-3xl leading-[1.05] text-ink-900 sm:text-4xl lg:text-5xl">
            Partenaires &amp; <WavyAccent>bailleurs</WavyAccent>
          </h2>
          <p className="mt-4 text-lg text-ink-600">
            L’enveloppe de l’édition 2026 est constituée par un collectif de bailleurs
            institutionnels et partenaires internationaux, qui accompagnent et soutiennent le
            financement des projets retenus.
          </p>
        </Reveal>

        <RevealGroup as="ul" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PARTNERS.map((partner) => (
            <PartnerTile key={partner.name} partner={partner} />
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
