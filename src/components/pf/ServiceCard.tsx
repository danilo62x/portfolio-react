import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { formatCurrency } from '@/lib/format'
import type { Service } from '@/data/types'

interface Props {
  service: Service
  /** Mostra a lista de entregáveis. */
  detailed?: boolean
}

export default function ServiceCard({ service, detailed = false }: Props) {
  const { t, i18n } = useTranslation()
  return (
    <div className="flex flex-col rounded-2xl border border-themed surface-card p-6 shadow-theme-sm transition hover:shadow-theme-md">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
        <IconBase name={service.icon} size={22} />
      </span>
      <h3 className="mt-5 text-lg font-bold text-heading">{service.name}</h3>
      <p className="mt-2 text-sm text-muted">{detailed ? service.description : service.summary}</p>

      {detailed && (
        <ul className="mt-4 space-y-2">
          {service.deliverables.map((d) => (
            <li key={d} className="flex items-start gap-2 text-sm text-body">
              <IconBase name="check" size={16} className="mt-0.5 text-success-600" strokeWidth={2.4} />
              {d}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex items-end justify-between gap-3 border-t border-themed pt-4">
        <div>
          <p className="text-xs text-muted">{t('services.priceFrom')}</p>
          <p className="text-lg font-bold text-heading">{formatCurrency(service.priceFrom, i18n.language)}</p>
        </div>
        <p className="text-xs text-muted">{t('services.weeks', { count: service.weeks })}</p>
      </div>

      <Link
        to={`/orcamento?servico=${service.slug}`}
        className="mt-4 flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        {t('services.request')}
        <IconBase name="arrow-right" size={16} />
      </Link>
    </div>
  )
}
