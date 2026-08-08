import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import EmptyState from '@/components/ui/EmptyState'
import Pagination from '@/components/ui/Pagination'
import CaseCard from '@/components/pf/CaseCard'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePortfolioStore } from '@/stores/portfolio'
import { filterCases, pageCount, paginate, sortCases } from '@/data/query'
import type { CaseCategory } from '@/data/types'

const CATEGORIES: (CaseCategory | 'all')[] = ['all', 'branding', 'web', 'app', 'ecommerce', 'campanha']
const PER_PAGE = 6

export default function CasesPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.cases'))

  const cases = usePortfolioStore((s) => s.cases)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CaseCategory | 'all'>('all')
  const [page, setPage] = useState(1)

  const results = useMemo(
    () => sortCases(filterCases(cases, { search, category, onlyPublished: true })),
    [cases, search, category]
  )

  const total = pageCount(results.length, PER_PAGE)
  const current = Math.min(page, total)
  const visible = paginate(results, current, PER_PAGE)

  const reset = (fn: () => void) => {
    fn()
    setPage(1)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16 lg:px-8">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">{t('cases.eyebrow')}</p>
        <h1 className="mt-2 font-bold text-heading text-title-sm sm:text-title-md">{t('cases.title')}</h1>
        <p className="mt-3 text-muted">{t('cases.subtitle')}</p>
      </header>

      <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => reset(() => setCategory(c))}
              className={`h-9 rounded-lg px-4 text-sm font-medium transition ${
                category === c
                  ? 'bg-brand-500 text-white'
                  : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {c === 'all' ? t('common.all') : t(`caseCategories.${c}`)}
            </button>
          ))}
        </div>

        <label className="relative w-full lg:w-72">
          <IconBase
            name="search"
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={search}
            onChange={(e) => reset(() => setSearch(e.target.value))}
            placeholder={t('cases.searchPlaceholder')}
            className="h-11 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-sm text-body focus-ring"
          />
        </label>
      </div>

      <p className="mt-6 text-sm text-muted">{t('cases.count', { count: results.length })}</p>

      {visible.length === 0 ? (
        <div className="mt-10">
          <EmptyState icon="briefcase" title={t('cases.emptyTitle')} description={t('cases.emptyDesc')} />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((study) => (
            <CaseCard key={study.id} study={study} />
          ))}
        </div>
      )}

      {total > 1 && (
        <div className="mt-10">
          <Pagination page={current} totalPages={total} onChange={setPage} />
        </div>
      )}
    </div>
  )
}
