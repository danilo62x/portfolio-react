import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import EmptyState from '@/components/ui/EmptyState'
import CaseCard from '@/components/pf/CaseCard'
import TestimonialCard from '@/components/pf/TestimonialCard'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePortfolioStore } from '@/stores/portfolio'
import { caseBySlug, nextCase, relatedCases, servicesOfCase, testimonialForCase } from '@/data/query'

export default function CaseDetailPage() {
  const { slug = '' } = useParams()
  const { t } = useTranslation()

  const cases = usePortfolioStore((s) => s.cases)
  const services = usePortfolioStore((s) => s.services)
  const testimonials = usePortfolioStore((s) => s.testimonials)

  const study = caseBySlug(cases, slug)
  usePageTitle(study?.title ?? t('cases.notFoundTitle'))

  if (!study || !study.published) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
        <EmptyState
          icon="briefcase"
          title={t('cases.notFoundTitle')}
          description={t('cases.notFoundDesc')}
          action={
            <Link
              to="/cases"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white"
            >
              <IconBase name="arrow-right" size={16} className="rotate-180" />
              {t('cases.backToList')}
            </Link>
          }
        />
      </div>
    )
  }

  const usedServices = servicesOfCase(services, study)
  const quote = testimonialForCase(testimonials, study.id)
  const related = relatedCases(cases, study, 3)
  const next = nextCase(cases, study)

  return (
    <article>
      {/* Capa */}
      <header className="relative">
        <div className="aspect-16/9 max-h-[520px] w-full overflow-hidden lg:aspect-21/9">
          <img src={study.cover} alt={study.title} className="h-full w-full object-cover" />
        </div>
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="-mt-16 rounded-2xl border border-themed surface-card p-6 shadow-theme-lg md:p-10">
            <div className="flex flex-wrap items-center gap-3">
              <Badge color="brand" variant="solid">
                {t(`caseCategories.${study.category}`)}
              </Badge>
              <span className="text-sm text-muted">
                {study.client} · {study.year}
              </span>
            </div>
            <h1 className="mt-4 font-bold text-heading text-title-sm sm:text-title-md">{study.title}</h1>
            <p className="mt-4 text-base text-muted sm:text-lg">{study.summary}</p>

            <dl className="mt-8 grid gap-6 border-t border-themed pt-6 sm:grid-cols-3">
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">{t('caseDetail.client')}</dt>
                <dd className="mt-1 text-sm font-medium text-heading">{study.client}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">{t('caseDetail.year')}</dt>
                <dd className="mt-1 text-sm font-medium text-heading">{study.year}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted">{t('caseDetail.services')}</dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">
                  {usedServices.map((s) => (
                    <Badge key={s.id} color="gray">
                      {s.name}
                    </Badge>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      {/* Desafio e solução */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-lg font-bold text-heading">{t('caseDetail.challenge')}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{study.challenge}</p>
          </div>
          <div>
            <h2 className="text-lg font-bold text-heading">{t('caseDetail.solution')}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{study.solution}</p>
          </div>
        </div>
      </section>

      {/* Resultados */}
      {study.results.length > 0 && (
        <section className="border-y border-themed bg-gray-50 dark:bg-gray-900/40">
          <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
            <h2 className="text-lg font-bold text-heading">{t('caseDetail.results')}</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              {study.results.map((r) => (
                <div key={r.label} className="rounded-2xl border border-themed surface-card p-6">
                  <p className="font-bold text-brand-500 text-title-sm">{r.value}</p>
                  <p className="mt-1 text-sm text-muted">{r.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Galeria */}
      {study.gallery.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2">
            {study.gallery.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={`${study.title} ${i + 1}`}
                loading="lazy"
                className={`w-full rounded-2xl object-cover ${i === 0 ? 'sm:col-span-2 aspect-16/9' : 'aspect-4/3'}`}
              />
            ))}
          </div>
        </section>
      )}

      {/* Depoimento do cliente */}
      {quote && (
        <section className="mx-auto max-w-3xl px-4 pb-14 sm:px-6 lg:px-8">
          <TestimonialCard item={quote} />
        </section>
      )}

      {/* Tags e navegação */}
      <section className="mx-auto max-w-5xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-themed py-6">
          <div className="flex flex-wrap gap-2">
            {study.tags.map((tag) => (
              <Badge key={tag} color="gray">
                {tag}
              </Badge>
            ))}
          </div>
          {next && (
            <Link
              to={`/cases/${next.slug}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-brand-600 dark:text-brand-400"
            >
              {t('caseDetail.next')}: {next.title}
              <IconBase name="arrow-right" size={16} />
            </Link>
          )}
        </div>
      </section>

      {/* Relacionados */}
      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <h2 className="text-lg font-bold text-heading">{t('caseDetail.related')}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((c) => (
              <CaseCard key={c.id} study={c} />
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-brand-500 px-6 py-12 text-center sm:px-12">
          <h2 className="font-bold text-white text-title-sm">{t('caseDetail.ctaTitle')}</h2>
          <Link
            to="/orcamento"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-brand-600"
          >
            {t('home.cta.button')}
            <IconBase name="arrow-right" size={18} />
          </Link>
        </div>
      </section>
    </article>
  )
}
