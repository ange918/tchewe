import { useEffect, useState } from 'react'
import { DEPOSIT_FEE_EUR } from '../store/application'

export interface PaymentCoordinates {
  beneficiary: string
  bankName: string
  iban: string
  bic: string
  paymentReference: string
  amountEur: number
  instructions: string
}

export type PaymentWorkflowStatus =
  | 'pending_acceptance'
  | 'awaiting_admin_coords'
  | 'coords_provided'

export interface DossierPaymentWorkflow {
  dossierId: string
  reference: string
  projectTitle: string
  applicantName: string
  applicantEmail: string
  grantAmount: number
  status: PaymentWorkflowStatus
  acceptedAt: string | null
  coordinates: PaymentCoordinates | null
  coordsProvidedAt: string | null
  adminReadAt: string | null
}

const WORKFLOW_STORAGE_KEY = 'innova-fund-payment-workflow-v1'
const WORKFLOW_EVENT = 'innova-payment-workflow-changed'

function loadWorkflowMap(): Record<string, DossierPaymentWorkflow> {
  try {
    const raw = localStorage.getItem(WORKFLOW_STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, DossierPaymentWorkflow>
  } catch {
    return {}
  }
}

function saveWorkflowMap(map: Record<string, DossierPaymentWorkflow>): void {
  try {
    localStorage.setItem(WORKFLOW_STORAGE_KEY, JSON.stringify(map))
    window.dispatchEvent(new CustomEvent(WORKFLOW_EVENT))
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function getDossierPaymentWorkflow(dossierId: string): DossierPaymentWorkflow | null {
  if (!dossierId) return null
  const map = loadWorkflowMap()
  return map[dossierId] ?? null
}

export function listAllPaymentWorkflows(): DossierPaymentWorkflow[] {
  return Object.values(loadWorkflowMap()).sort((a, b) => {
    const at = a.acceptedAt ? new Date(a.acceptedAt).getTime() : 0
    const bt = b.acceptedAt ? new Date(b.acceptedAt).getTime() : 0
    return bt - at
  })
}

export function listPendingAdminCoordinateRequests(): DossierPaymentWorkflow[] {
  return listAllPaymentWorkflows().filter((item) => item.status === 'awaiting_admin_coords')
}

export function acceptFundingConditions(input: {
  dossierId: string
  reference: string
  projectTitle: string
  applicantName: string
  applicantEmail: string
  grantAmount: number
}): DossierPaymentWorkflow {
  const map = loadWorkflowMap()
  const existing = map[input.dossierId]
  const now = new Date().toISOString()

  const next: DossierPaymentWorkflow =
    existing && existing.status !== 'pending_acceptance'
      ? {
          ...existing,
          reference: input.reference,
          projectTitle: input.projectTitle,
          applicantName: input.applicantName,
          applicantEmail: input.applicantEmail,
          grantAmount: input.grantAmount,
        }
      : {
          dossierId: input.dossierId,
          reference: input.reference,
          projectTitle: input.projectTitle,
          applicantName: input.applicantName,
          applicantEmail: input.applicantEmail,
          grantAmount: input.grantAmount,
          status: 'awaiting_admin_coords',
          acceptedAt: now,
          coordinates: null,
          coordsProvidedAt: null,
          adminReadAt: null,
        }

  map[input.dossierId] = next
  saveWorkflowMap(map)
  return next
}

export function submitAdminPaymentCoordinates(input: {
  dossierId: string
  coordinates: PaymentCoordinates
  fallbackMeta?: {
    reference: string
    projectTitle: string
    applicantName: string
    applicantEmail: string
    grantAmount: number
  }
}): DossierPaymentWorkflow {
  const map = loadWorkflowMap()
  const existing = map[input.dossierId]
  const now = new Date().toISOString()

  const next: DossierPaymentWorkflow = {
    dossierId: input.dossierId,
    reference: existing?.reference ?? input.fallbackMeta?.reference ?? '',
    projectTitle: existing?.projectTitle ?? input.fallbackMeta?.projectTitle ?? 'Projet',
    applicantName: existing?.applicantName ?? input.fallbackMeta?.applicantName ?? 'Porteur de projet',
    applicantEmail: existing?.applicantEmail ?? input.fallbackMeta?.applicantEmail ?? '',
    grantAmount: existing?.grantAmount ?? input.fallbackMeta?.grantAmount ?? 0,
    status: 'coords_provided',
    acceptedAt: existing?.acceptedAt ?? now,
    coordinates: {
      ...input.coordinates,
      amountEur: input.coordinates.amountEur || DEPOSIT_FEE_EUR,
    },
    coordsProvidedAt: now,
    adminReadAt: existing?.adminReadAt ?? now,
  }

  map[input.dossierId] = next
  saveWorkflowMap(map)
  return next
}

/**
 * Hook réactif synchronisé avec localStorage pour refléter immédiatement
 * l'acceptation des conditions et l'envoi des coordonnées bancaires.
 */
export function usePaymentWorkflows() {
  const [workflows, setWorkflows] = useState<Record<string, DossierPaymentWorkflow>>(() =>
    loadWorkflowMap(),
  )

  useEffect(() => {
    const sync = () => setWorkflows(loadWorkflowMap())
    window.addEventListener(WORKFLOW_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(WORKFLOW_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const list = Object.values(workflows).sort((a, b) => {
    const at = a.acceptedAt ? new Date(a.acceptedAt).getTime() : 0
    const bt = b.acceptedAt ? new Date(b.acceptedAt).getTime() : 0
    return bt - at
  })

  return {
    workflows,
    list,
    pendingCoords: list.filter((item) => item.status === 'awaiting_admin_coords'),
    forDossier: (dossierId: string | undefined | null) =>
      dossierId ? (workflows[dossierId] ?? null) : null,
  }
}
