export interface FundingConditionItem {
  code: string
  title: string
  detail: string
}

/**
 * Les 5 conditions officielles notifiées par courriel dès la réussite
 * aux 10 questions d'évaluation.
 */
export const FUNDING_CONDITIONS: readonly FundingConditionItem[] = [
  {
    code: '01',
    title: 'Être majeur',
    detail: 'Avoir au moins 18 ans révolus à la date de la demande et fournir une pièce d’identité valide.',
  },
  {
    code: '02',
    title: 'Résider dans l’espace UE',
    detail: 'Justifier d’une résidence principale et d’un compte bancaire domicilié dans l’Union européenne.',
  },
  {
    code: '03',
    title: 'Faire un compte rendu chaque mois',
    detail: 'Transmettre un rapport mensuel d’avancement opérationnel, financier et d’impact.',
  },
  {
    code: '04',
    title: 'Verser 15 % après 2 ans à nos organisations sociales',
    detail:
      'À l’issue d’un différé de 2 ans suivant le financement, reverser 15 % des bénéfices générés à nos organisations sociales partenaires.',
  },
  {
    code: '05',
    title: 'Frais de dépôt de 120 €',
    detail:
      'Régler et justifier les frais de dépôt réglementaires de 120 € pour finaliser l’ouverture du dossier de versement.',
  },
] as const

export interface NotificationEmail {
  id: string
  dossierId: string
  recipientEmail: string
  recipientName: string
  reference: string
  projectTitle: string
  amount: number
  subject: string
  sentAt: string
  conditions: readonly FundingConditionItem[]
  deliveryStatus: 'sent' | 'queued_webhook'
}

const EMAIL_STORAGE_KEY = 'innova-fund-emails-v1'

function loadEmails(): Record<string, NotificationEmail> {
  try {
    const raw = localStorage.getItem(EMAIL_STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, NotificationEmail>
  } catch {
    return {}
  }
}

function saveEmails(map: Record<string, NotificationEmail>): void {
  try {
    localStorage.setItem(EMAIL_STORAGE_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function getSentConditionsEmail(dossierId: string): NotificationEmail | null {
  if (!dossierId) return null
  const all = loadEmails()
  return all[dossierId] ?? null
}

export function buildConditionsEmailText(email: NotificationEmail): string {
  const lines = [
    `Objet : ${email.subject}`,
    `Destinataire : ${email.recipientName} <${email.recipientEmail}>`,
    `Référence dossier : ${email.reference}`,
    '',
    `Bonjour ${email.recipientName},`,
    '',
    `Félicitations ! Vous avez validé l’étape des 10 questions pour votre projet « ${email.projectTitle} ».`,
    `Voici les conditions requises pour obtenir votre financement :`,
    '',
    ...email.conditions.map((c) => `- ${c.title} : ${c.detail}`),
    '',
    'Connectez-vous à votre espace porteur pour transmettre votre justificatif de frais de dépôt (120 €) et votre RIB/IBAN.',
    '',
    'L’équipe INNOVA FUND',
  ]
  return lines.join('\n')
}

export async function dispatchFundingConditionsEmail(input: {
  dossierId: string
  recipientEmail: string
  recipientName: string
  reference: string
  projectTitle: string
  amount: number
}): Promise<NotificationEmail> {
  const email: NotificationEmail = {
    id: crypto.randomUUID(),
    dossierId: input.dossierId,
    recipientEmail: input.recipientEmail,
    recipientName: input.recipientName,
    reference: input.reference,
    projectTitle: input.projectTitle,
    amount: input.amount,
    subject: `INNOVA FUND — Conditions d’octroi de votre financement (${input.reference})`,
    sentAt: new Date().toISOString(),
    conditions: FUNDING_CONDITIONS,
    deliveryStatus: 'sent',
  }

  const webhook = import.meta.env.VITE_EMAIL_WEBHOOK_URL as string | undefined
  if (webhook) {
    try {
      await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: email.recipientEmail,
          subject: email.subject,
          text: buildConditionsEmailText(email),
          reference: email.reference,
          conditions: email.conditions,
        }),
      })
      email.deliveryStatus = 'queued_webhook'
    } catch {
      // Fall back cleanly to local delivery store if external webhook is unreachable
    }
  }

  const all = loadEmails()
  all[input.dossierId] = email
  saveEmails(all)
  return email
}
