import { MEDIA, MEDIA_ALT } from '../../data/media'

/**
 * Visuel Bento principal du Hero : grande photographie éditoriale surmontant
 * deux tuiles asymétriques Encre & Ube, sans surcharge ni doublon métrique.
 */
export function HeroVisual() {
  return (
    <div className="flex h-full flex-col gap-3.5">
      {/* Photographie éditoriale dominante */}
      <div className="relative flex-1 min-h-[280px] overflow-hidden rounded-3xl bg-ink-900 sm:min-h-[340px]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-ink-800 via-ink-900 to-brand-950"
        />
        <img
          src={MEDIA.heroArch}
          alt={MEDIA_ALT.heroArch}
          className="relative h-full w-full object-cover object-center"
          loading="eager"
          fetchPriority="high"
          referrerPolicy="no-referrer"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/20 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
          <p className="text-xs font-bold text-matcha-300">Programme 2026 · Dossiers ouverts</p>
          <p className="mt-1 max-w-md text-sm leading-snug font-semibold text-white sm:text-base">
            Accompagnement des initiatives à impact social, écologique et territorial.
          </p>
        </div>
      </div>

      {/* Duo Bento asymétrique Encre / Ube */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[1.15fr_0.85fr]">
        <div className="flex flex-col justify-between rounded-3xl bg-ink-900 p-5 text-white sm:p-6">
          <p className="text-xs font-bold text-matcha-300">Évaluation unique</p>
          <div className="mt-3">
            <p className="text-2xl font-extrabold tracking-[-0.03em] text-white tabular-nums sm:text-[1.75rem]">
              10 questions
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-300">
              Sans chronomètre, suivies d’une notification par e-mail.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl bg-brand-100 p-5 text-ink-900 sm:p-6">
          <p className="text-xs font-bold text-brand-800">Espace UE · Dossier</p>
          <div className="mt-3">
            <p className="text-2xl font-extrabold tracking-[-0.03em] text-ink-900 tabular-nums sm:text-[1.75rem]">
              120 €
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-800">
              Frais de dépôt uniques.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
