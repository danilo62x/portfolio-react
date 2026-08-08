import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { LeadStage, ProposalStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

const STAGE_COLOR: Record<LeadStage, Color> = {
  novo: 'gray',
  contato: 'brand',
  proposta: 'warning',
  ganho: 'success',
  perdido: 'error',
}

const PROPOSAL_COLOR: Record<ProposalStatus, Color> = {
  rascunho: 'gray',
  enviada: 'brand',
  aceita: 'success',
  recusada: 'error',
}

export function StagePill({ stage }: { stage: LeadStage }) {
  const { t } = useTranslation()
  return (
    <Badge color={STAGE_COLOR[stage]} dot>
      {t(`leadStages.${stage}`)}
    </Badge>
  )
}

export function ProposalPill({ status }: { status: ProposalStatus }) {
  const { t } = useTranslation()
  return (
    <Badge color={PROPOSAL_COLOR[status]} dot>
      {t(`proposalStatuses.${status}`)}
    </Badge>
  )
}
