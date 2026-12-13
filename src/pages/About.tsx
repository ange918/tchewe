import { ButtonLink } from '../components/ui/Button'
import { SectionKicker, WavyAccent } from '../components/ui/WavyAccent'
import { MEDIA, MEDIA_ALT } from '../data/media'
import { Enter, Reveal } from '../components/ui/motion'

const ELIGIBILITY = [
  'Être majeur (18 ans révolus) et résider dans l’espace de l’Union européenne (UE).',
  'Porter un projet à impact social, environnemental ou éducatif déjà formalisé.',
  'Solliciter un montant compris entre 2 000 € et 650 000 € sur 3 à 24 mois.',
  'S’engager à faire un compte rendu mensuel et à verser 15 % après 2 ans à nos organisations sociales.',
  'S’acquitter des frais de dépôt de 120 € après réception de l’e-mail de notification.',
  'Fournir un dossier complet : pitch deck, business plan et pièce d’identité UE.',
]

const FUNDERS = [
  {
    name: 'Banque Mondiale',
    role: 'Bailleur institutionnel — dotation du fonds d’amorçage et appui structurel.',
    logo: '/images/partners/banque-mondiale.svg',
  },
  {
    name: 'Union Européenne',
    role: 'Cofinancement des projets à fort impact social et transition écologique.',
    logo: '/images/partners/union-europeenne.svg',
  },
  {
    name: 'Organisation Mondiale de la Santé (OMS)',
    role: 'Appui aux initiatives de santé communautaire et d’hygiène publique.',
    logo: '/images/partners/oms.svg',
  },
  {
    name: 'Mastercard',
    role: 'Inclusion financière, autonomisation économique des jeunes et entrepreneuriat.',
    logo: '/images/partners/mastercard.svg',
  },
  {
    name: 'Coopération Internationale',
    role: 'Appui technique, mobilité et suivi des indicateurs d’impact.',
    logo: '/images/partners/cooperation-internationale.svg',
  },
]

const FAQ = [
  {
    q: 'La subvention doit-elle être remboursée ?',
    a: 'Non. Il s’agit d’une subvention non remboursable dès lors que les conditions du programme sont respectées et que le compte rendu mensuel est transmis.',
  },
  {
    q: 'Quelles sont les conditions pour recevoir le financement ?',
    a: 'Être majeur, résider dans l’espace UE, faire un compte rendu chaque mois, commencer après 2 ans par verser 15 % à nos organisations sociales et régler les frais de dépôt de 120 €. Ces conditions vous sont notifiées par e-mail dès la fin du questionnaire.',
  },
  {
    q: 'Comment se déroule le questionnaire de 10 questions ?',
    a: 'L’évaluation s’effectue en une seule étape de 10 questions, sans chronomètre. Dès validation de vos réponses, vous recevez un e-mail récapitulatif des conditions d’octroi.',
  },
  {
    q: 'À quel moment faut-il régler les frais de dépôt de 120 € ?',
    a: 'Après avoir répondu aux 10 questions et reçu votre e-mail de notification. Vous transmettez ensuite la preuve de règlement de 120 € ainsi que votre IBAN européen.',
  },
  {
    q: 'En quoi consiste le versement de 15 % après 2 ans ?',
    a: 'À l’issue des deux premières années d’activité, le lauréat commence à verser 15 % à nos organisations sociales partenaires afin de pérenniser les projets à impact.',
  },
]

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24 rounded-3xl bg-white p-6 sm:p-8">
      <Reveal>
        <h2 className="text-2xl text-ink-900 sm:text-3xl">{title}</h2>
        <div className="mt-5 space-y-4 text-[0.98rem] leading-relaxed text-ink-600">{children}</div>
      </Reveal>
    </section>
  )
}

export function About() {
  return (
    <div className="bg-ink-50 pb-20">
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-12 sm:px-6 lg:grid lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-12 lg:pt-16">
        <Enter>
          <SectionKicker index="01" label="Notre vision" />
          <h1 className="mt-5 text-[2.4rem] leading-[0.98] text-ink-900 sm:text-5xl lg:text-[3.5rem]">
            Financer celles et ceux qui <WavyAccent>font bouger</WavyAccent> les lignes.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
            INNOVA FUND est un programme d’appui au financement porté par un collectif de bailleurs
            institutionnels et privés. Notre conviction : l’accès au capital d’amorçage ne devrait
            dépendre ni du réseau, ni du lieu de naissance, mais de la solidité du projet et de
            l’engagement du porteur.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/auth/register" size="lg">
              Présenter mon projet
            </ButtonLink>
            <ButtonLink to="/#processus" size="lg" variant="matcha">
              Voir les 6 étapes
            </ButtonLink>
          </div>
        </Enter>

        <Enter delay={0.12} className="mt-10 lg:mt-0">
          <div className="relative aspect-4/3 overflow-hidden rounded-3xl bg-ink-900">
            <img
              src={MEDIA.aboutArch}
              alt={MEDIA_ALT.aboutArch}
              className="absolute inset-0 h-full w-full object-cover"
              loading="eager"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/75 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 rounded-full bg-matcha-300 px-3.5 py-1.5 text-xs font-extrabold text-ink-900">
              Édition 2026 · Impact social &amp; environnemental
            </span>
          </div>
        </Enter>
      </section>

      <div className="mx-auto max-w-4xl space-y-5 px-4 sm:px-6">
        <Section id="eligibilite" title="Critères d’éligibilité">
          <ul className="space-y-2.5">
            {ELIGIBILITY.map((item) => (
              <li key={item} className="flex gap-3">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-600" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="bailleurs" title="Nos bailleurs &amp; partenaires">
          <p>
            L’enveloppe et l’accompagnement de l’édition 2026 sont assurés par un collectif
            de partenaires institutionnels et financiers internationaux engagés pour l’impact.
          </p>
          <ul className="mt-4 divide-y divide-ink-100 rounded-2xl bg-ink-50/70">
            {FUNDERS.map((funder) => (
              <li
                key={funder.name}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-2">
                    <img
                      src={funder.logo}
                      alt={funder.name}
                      className="h-full w-full object-contain"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </span>
                  <span className="font-bold tracking-[-0.01em] text-ink-900">{funder.name}</span>
                </div>
                <span className="text-sm text-ink-600 sm:text-right">{funder.role}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="cgu" title="Conditions générales d’utilisation">
          <p>
            L’inscription au programme vaut acceptation pleine et entière des engagements suivants,
            rappelés et validés explicitement lors de la création du compte :
          </p>
          <ol className="space-y-3">
            <li>
              <strong className="font-bold text-ink-900">Majorité et résidence dans l’espace UE.</strong>{' '}
              Le candidat doit être majeur (18 ans révolus) et résider de manière effective dans
              l’un des pays membres de l’Union européenne.
            </li>
            <li>
              <strong className="font-bold text-ink-900">
                Compte rendu mensuel et versement solidaire de 15 % après 2 ans.
              </strong>{' '}
              Le lauréat adresse un compte rendu chaque mois sur l’avancement de son projet et
              commence, après 2 ans, par verser 15 % à nos organisations sociales.
            </li>
            <li>
              <strong className="font-bold text-ink-900">Frais de dépôt de 120 €.</strong>{' '}
              À l’issue des 10 questions sans chronomètre, un e-mail récapitulatif est envoyé et le
              candidat transmet la preuve de règlement des frais de dépôt de 120 € avant le
              virement.
            </li>
          </ol>
        </Section>

        <Section id="confidentialite" title="Charte de confidentialité">
          <p>
            Les données transmises (identité, date de naissance, pièces du dossier, coordonnées
            bancaires) sont collectées pour l’unique instruction de votre candidature. Elles sont
            accessibles aux seuls agents habilités du programme et à ses bailleurs dans le cadre du
            contrôle de l’usage des fonds.
          </p>
          <p>
            La collecte est limitée au strict nécessaire. Vous disposez d’un droit d’accès, de
            rectification et de suppression de vos données, exerçable depuis votre espace membre ou
            sur demande auprès de l’administration du programme.
          </p>
        </Section>

        <Section id="faq" title="Questions fréquentes">
          <dl className="divide-y divide-ink-100 rounded-2xl bg-ink-50/70">
            {FAQ.map((item) => (
              <div key={item.q} className="p-5">
                <dt className="font-bold tracking-[-0.01em] text-ink-900">{item.q}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-ink-600">{item.a}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="mentions" title="Mentions légales">
          <p>
            INNOVA FUND — programme d’appui au financement, édition 2026. Les informations publiées
            sur ce site sont fournies à titre indicatif et ne constituent pas une offre de
            financement ferme. L’attribution d’une subvention reste soumise à l’instruction complète
            du dossier et à la validation des pièces justificatives.
          </p>
        </Section>
      </div>
    </div>
  )
}
