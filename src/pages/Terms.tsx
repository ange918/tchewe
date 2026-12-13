import { ButtonLink } from '../components/ui/Button'
import { ArrowRightIcon, CheckCircleIcon, ShieldIcon } from '../components/ui/icons'
import { SectionKicker, WavyAccent } from '../components/ui/WavyAccent'
import { Enter, Reveal } from '../components/ui/motion'

export function Terms() {
  return (
    <div className="bg-ink-50">
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <Enter>
            <SectionKicker index="01" label="Cadre contractuel" />
            <h1 className="mt-5 text-3xl leading-[1.03] font-extrabold text-ink-900 sm:text-4xl lg:text-5xl">
              Conditions Générales du <WavyAccent>Programme</WavyAccent>
            </h1>
            <p className="mt-4 text-base text-ink-600 sm:text-lg">
              Édition 2026 — Programme d’appui au financement des initiatives entrepreneuriales à fort
              impact social, environnemental et technologique.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-ink-500">
              <span>Dernière mise à jour : 22 septembre 2026</span>
              <span aria-hidden>·</span>
              <span>Applicable à tous les candidats et lauréats</span>
            </div>
          </Enter>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="space-y-5">
          {/* Article 1 */}
          <Reveal as="section" className="rounded-3xl bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 text-sm font-black text-matcha-300 tabular-nums">
                01
              </span>
              <h2 className="text-xl font-bold text-ink-900">
                Objet du Programme &amp; Nature du Financement
              </h2>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-700">
              <p>
                Le programme <strong>INNOVA FUND (Édition 2026)</strong> est un mécanisme d’appui
                financier et technique institué en partenariat avec des bailleurs multilatéraux
                (Banque Mondiale, Union Européenne, OMS, Mastercard, Coopération Internationale).
              </p>
              <p>
                Il a pour vocation d’octroyer une <strong>subvention non remboursable</strong>{' '}
                comprise entre <strong>2 000 €</strong> et <strong>650 000 €</strong> par projet
                sélectionné, destinée exclusivement à financer le démarrage, l’accélération ou
                l’extension d’initiatives créatrices de valeur sociétale, économique ou
                environnementale mesurable.
              </p>
              <div className="mt-3 flex items-start gap-2.5 rounded-2xl bg-matcha-100/70 p-4 text-xs leading-relaxed font-medium text-ink-900">
                <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-ink-900" />
                <span>
                  <strong>Non-remboursabilité :</strong> Les sommes perçues ne constituent ni un
                  prêt ni une dette. Elles sont définitivement acquises au porteur de projet sous
                  réserve du strict respect de la destination des fonds déclarée et des obligations de
                  reddition de comptes.
                </span>
              </div>
            </div>
          </Reveal>

          {/* Article 2 */}
          <Reveal as="section" className="rounded-3xl bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 text-sm font-black text-matcha-300 tabular-nums">
                02
              </span>
              <h2 className="text-xl font-bold text-ink-900">Critères d’Éligibilité des Candidats</h2>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-700">
              <p>
                Pour être recevable, toute candidature doit satisfaire cumulativement aux conditions
                suivantes :
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-ink-700">
                <li>Être une personne physique majeure (18 ans révolus).</li>
                <li>Résider de façon effective dans l’espace de l’Union européenne (UE).</li>
                <li>
                  Présenter un plan d’affaires (Business Plan), une présentation synthétique (Pitch
                  Deck) et les pièces d’identité requises.
                </li>
                <li>
                  Solliciter une subvention comprise dans la fourchette officielle de 2 000 € à
                  650 000 €, avec un calendrier d’exécution prévisionnel de 3 à 24 mois.
                </li>
                <li>Attester de l’authenticité des pièces justificatives fournies.</li>
              </ul>
            </div>
          </Reveal>

          {/* Article 3 */}
          <Reveal as="section" className="rounded-3xl bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 text-sm font-black text-matcha-300 tabular-nums">
                03
              </span>
              <h2 className="text-xl font-bold text-ink-900">
                Évaluation Unique (10 Questions) &amp; Notification E-mail
              </h2>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-700">
              <p>L’accès au financement repose sur un processus clair et sans pression de temps :</p>
              <ol className="list-decimal space-y-2 pl-5">
                <li>
                  <strong>Instruction administrative :</strong> Vérification de la complétude du
                  dossier et de la résidence dans l’espace UE par le comité de gestion.
                </li>
                <li>
                  <strong>Évaluation unique — 10 questions sans chronomètre :</strong> Toutes les
                  questions (vision, modèle économique, impact et engagements) sont réunies en une
                  seule étape sans limite de temps.
                </li>
                <li>
                  <strong>Notification officielle par e-mail :</strong> Dès que le candidat répond
                  aux 10 questions, un e-mail récapitulant les 5 conditions d’obtention du
                  financement lui est automatiquement transmis.
                </li>
              </ol>
            </div>
          </Reveal>

          {/* Article 4 */}
          <Reveal as="section" className="rounded-3xl bg-brand-100 p-6 text-ink-900 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 text-sm font-black text-matcha-300 tabular-nums">
                04
              </span>
              <h2 className="text-xl font-bold text-ink-900">
                Frais de Dépôt de 120 € &amp; Compte UE
              </h2>
            </div>
            <div className="mt-4 space-y-3 text-base leading-relaxed text-ink-800">
              <p>
                Conformément à l’e-mail envoyé après l’évaluation, l’instruction finale du versement
                requiert le règlement des <strong>frais de dépôt de 120 €</strong>.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-white p-4">
                  <h3 className="text-sm font-bold text-ink-900">Justificatif attendu</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-700">
                    Le candidat téléverse dans son espace le reçu de règlement des 120 € ainsi que
                    le relevé d’identité bancaire (IBAN) de son compte dans l’espace UE.
                  </p>
                </div>
                <div className="rounded-2xl bg-matcha-300 p-4">
                  <h3 className="text-sm font-bold text-ink-900">Validation &amp; déblocage</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-900">
                    Dès vérification des frais de dépôt par le pôle d’audit, l’ordre de virement de
                    la subvention est émis vers votre compte UE.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Article 5 */}
          <Reveal as="section" className="rounded-3xl bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 text-sm font-black text-matcha-300 tabular-nums">
                05
              </span>
              <h2 className="text-xl font-bold text-ink-900">
                Compte Rendu Mensuel &amp; Versement de 15 % après 2 ans
              </h2>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-700">
              <p>
                En adhérant au programme INNOVA FUND, chaque lauréat souscrit à deux engagements
                opérationnels continus :
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Compte rendu chaque mois :</strong> Transmission d’un point mensuel sur
                  l’avancement du projet, l’usage des fonds et les indicateurs d’impact.
                </li>
                <li>
                  <strong>Contribution solidaire après 2 ans :</strong> À l’issue de deux années
                  d’activité, le bénéficiaire commence à verser <strong>15 %</strong> à nos
                  organisations sociales partenaires.
                </li>
              </ul>
            </div>
          </Reveal>

          {/* Article 6 */}
          <Reveal as="section" className="rounded-3xl bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 text-sm font-black text-matcha-300 tabular-nums">
                06
              </span>
              <h2 className="text-xl font-bold text-ink-900">
                Virement des Fonds &amp; Audit d’Utilisation
              </h2>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-700">
              <p>
                Après vérification administrative, validation des 10 questions, envoi de l’e-mail de
                conditions et contrôle du justificatif des frais de dépôt de 120 €,{' '}
                <strong>l’ordre de virement irrévocable</strong> de la subvention est émis vers
                votre compte bancaire dans l’espace UE.
              </p>
              <p>
                Le bénéficiaire conserve l’ensemble des factures et pièces comptables relatives aux
                dépenses effectuées pendant une durée minimale de cinq (5) ans.
              </p>
            </div>
          </Reveal>

          {/* Article 7 */}
          <Reveal as="section" className="rounded-3xl bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-900 text-sm font-black text-matcha-300 tabular-nums">
                07
              </span>
              <h2 className="text-xl font-bold text-ink-900">
                Protection des Données &amp; Confidentialité
              </h2>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-700">
              <p>
                Toutes les données personnelles et documents techniques sont traités avec le plus
                haut niveau de confidentialité et réservés aux membres habilités du comité d’examen.
              </p>
            </div>
          </Reveal>
        </div>

        {/* Bloc d'action */}
        <Reveal className="mt-10 rounded-3xl bg-ink-900 p-8 text-center text-white sm:p-10">
          <ShieldIcon className="mx-auto h-10 w-10 text-matcha-300" />
          <h3 className="mt-4 text-2xl font-bold text-white">Prêt à soumettre votre dossier ?</h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ink-300">
            L’inscription est gratuite et s’effectue en quelques minutes. Votre dossier est ensuite
            suivi en temps réel sur votre tableau de bord.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink to="/auth/register" size="lg" variant="matcha">
              Créer mon compte candidat
              <ArrowRightIcon className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <ButtonLink to="/#processus" variant="onDark" size="lg">
              Revoir les 6 étapes
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </div>
  )
}
