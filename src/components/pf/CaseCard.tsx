import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import type { CaseStudy } from '@/data/types'

interface Props {
  study: CaseStudy
  /** Cartão maior, usado no destaque da home. */
  featured?: boolean
}

export default function CaseCard({ study, featured = false }: Props) {
  const { t } = useTranslation()
  return (
    <Link
      to={`/cases/${study.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-themed surface-card shadow-theme-sm transition hover:shadow-theme-lg"
    >
      <div className={`relative overflow-hidden ${featured ? 'aspect-16/10' : 'aspect-4/3'}`}>
        <img
          src={study.cover}
          alt={study.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4">
          <Badge color="brand" variant="solid">
            {t(`caseCategories.${study.category}`)}
          </Badge>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <p className="text-xs font-medium uppercase tracking-wider text-muted">
          {study.client} · {study.year}
        </p>
        <h3 className={`mt-2 font-bold text-heading ${featured ? 'text-title-sm' : 'text-lg'}`}>
          {study.title}
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted">{study.summary}</p>

        {study.results.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-themed pt-4">
            {study.results.slice(0, featured ? 3 : 2).map((r) => (
              <div key={r.label}>
                <p className="text-lg font-bold text-brand-500">{r.value}</p>
                <p className="text-xs text-muted">{r.label}</p>
              </div>
            ))}
          </div>
        )}

        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-400">
          {t('common.viewCase')}
          <IconBase name="arrow-right" size={16} className="transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}
