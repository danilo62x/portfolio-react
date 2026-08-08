import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import { formatDate } from '@/lib/format'
import type { Lead } from '@/data/types'

interface Props {
  lead: Lead
  onOpen: (lead: Lead) => void
  onDragStart: (e: React.DragEvent, leadId: number) => void
}

export default function LeadCard({ lead, onOpen, onDragStart }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <article
      draggable
      onDragStart={(e) => onDragStart(e, lead.id)}
      onClick={() => onOpen(lead)}
      className="cursor-pointer rounded-xl border border-themed surface-card p-4 shadow-theme-xs transition hover:shadow-theme-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-heading">{lead.company || lead.name}</p>
          <p className="truncate text-xs text-muted">{lead.name}</p>
        </div>
        <Badge color="gray">{t(`leadSources.${lead.source}`)}</Badge>
      </div>

      <p className="mt-3 line-clamp-2 text-xs text-muted">{lead.message}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1">
          <IconBase name="dollar" size={13} />
          {lead.budget}
        </span>
        <span className="inline-flex items-center gap-1">
          <IconBase name="clock" size={13} />
          {lead.deadline}
        </span>
      </div>

      <p className="mt-3 border-t border-themed pt-2 text-[11px] text-muted">
        {formatDate(lead.createdAt, i18n.language)}
      </p>
    </article>
  )
}
