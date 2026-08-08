import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import ServiceCard from '@/components/pf/ServiceCard'
import ProcessSteps from '@/components/pf/ProcessSteps'
import FaqAccordion from '@/components/pf/FaqAccordion'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePortfolioStore } from '@/stores/portfolio'
import { serviceCategories, servicesByCategory } from '@/data/query'
import type { ServiceCategory } from '@/data/types'

export default function ServicesPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.services'))

  const services = usePortfolioStore((s) => s.services)
  const [category, setCategory] = useState<ServiceCategory | 'all'>('all')
  const categories = serviceCategories(services)
  const visible = servicesByCategory(services, category)

  return (
    <div>
      <header className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">
            {t('services.eyebrow')}
          </p>
          <h1 className="mt-2 font-bold text-heading text-title-sm sm:text-title-md">{t('services.title')}</h1>
          <p className="mt-3 text-muted">{t('services.subtitle')}</p>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`h-9 rounded-lg px-4 text-sm font-medium transition ${
              category === 'all'
                ? 'bg-brand-500 text-white'
                : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {t('common.all')}
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`h-9 rounded-lg px-4 text-sm font-medium transition ${
                category === c
                  ? 'bg-brand-500 text-white'
                  : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {t(`serviceCategories.${c}`)}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((service) => (
            <ServiceCard key={service.id} service={service} detailed />
          ))}
        </div>
      </header>

      <section className="border-y border-themed bg-gray-50 dark:bg-gray-900/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">
              {t('home.process.eyebrow')}
            </p>
            <h2 className="mt-2 font-bold text-heading text-title-sm">{t('home.process.title')}</h2>
            <p className="mt-3 text-muted">{t('home.process.subtitle')}</p>
          </div>
          <div className="mt-10">
            <ProcessSteps />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-bold text-heading text-title-sm">{t('services.faqTitle')}</h2>
        <div className="mt-8">
          <FaqAccordion />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-themed surface-card px-6 py-10 text-center sm:px-12 lg:flex-row lg:text-left">
          <div>
            <h2 className="text-xl font-bold text-heading">{t('services.ctaTitle')}</h2>
            <p className="mt-2 text-muted">{t('services.ctaSubtitle')}</p>
          </div>
          <Link
            to="/orcamento"
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {t('home.cta.button')}
            <IconBase name="arrow-right" size={18} />
          </Link>
        </div>
      </section>
    </div>
  )
}
