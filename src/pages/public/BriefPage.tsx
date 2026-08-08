import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import StepIndicator from '@/components/pf/StepIndicator'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useBriefStore, STEPS } from '@/stores/brief'
import { usePortfolioStore } from '@/stores/portfolio'
import { useUiStore } from '@/stores/ui'
import { BUDGET_RANGES, DEADLINE_OPTIONS } from '@/data/mock'
import { serviceBySlug } from '@/data/query'

export default function BriefPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.brief'))

  const [params] = useSearchParams()
  const services = usePortfolioStore((s) => s.services)
  const addLead = usePortfolioStore((s) => s.addLead)
  const notifySuccess = useUiStore((s) => s.notifySuccess)

  const step = useBriefStore((s) => s.step)
  const draft = useBriefStore((s) => s.draft)
  const submitted = useBriefStore((s) => s.submitted)
  const setStep = useBriefStore((s) => s.setStep)
  const next = useBriefStore((s) => s.next)
  const back = useBriefStore((s) => s.back)
  const patch = useBriefStore((s) => s.patch)
  const toggleScope = useBriefStore((s) => s.toggleScope)
  const markSubmitted = useBriefStore((s) => s.markSubmitted)
  const reset = useBriefStore((s) => s.reset)
  const canAdvance = useBriefStore((s) => s.canAdvance)

  // Pré-seleciona o serviço quando a página é aberta a partir de um card.
  const preset = params.get('servico')
  useEffect(() => {
    if (preset && !draft.scope.includes(preset) && serviceBySlug(services, preset)) {
      toggleScope(preset)
    }
    // Só na montagem: depois disso quem manda é a escolha do visitante.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-600 dark:bg-success-500/15">
          <IconBase name="check-circle" size={30} />
        </span>
        <h1 className="mt-6 font-bold text-heading text-title-sm">{t('brief.doneTitle')}</h1>
        <p className="mt-3 text-muted">{t('brief.doneDesc')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/cases"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white"
          >
            {t('brief.doneCases')}
          </Link>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-12 items-center gap-2 rounded-xl border border-themed px-6 text-sm font-medium text-body"
          >
            {t('brief.doneAgain')}
          </button>
        </div>
      </div>
    )
  }

  const activeServices = services.filter((s) => s.active)
  const chosen = draft.scope
    .map((slug) => serviceBySlug(services, slug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))

  const submit = () => {
    addLead({
      name: draft.name,
      email: draft.email,
      company: draft.company,
      phone: draft.phone,
      budget: draft.budget,
      scope: draft.scope,
      deadline: draft.deadline,
      message: draft.message,
      source: 'briefing',
    })
    markSubmitted()
    notifySuccess(t('brief.success'))
  }

  const inputClass =
    'h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body placeholder:text-muted focus-ring'

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16 lg:px-8">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">{t('brief.eyebrow')}</p>
        <h1 className="mt-2 font-bold text-heading text-title-sm sm:text-title-md">{t('brief.title')}</h1>
        <p className="mt-3 text-muted">{t('brief.subtitle')}</p>
      </header>

      <div className="mt-10">
        <StepIndicator steps={STEPS} current={step} onStep={setStep} />
      </div>

      <div className="mt-8 rounded-2xl border border-themed surface-card p-6 shadow-theme-sm md:p-8">
        {/* Etapa 1 — escopo */}
        {step === 0 && (
          <div>
            <h2 className="text-lg font-bold text-heading">{t('brief.scope.title')}</h2>
            <p className="mt-1 text-sm text-muted">{t('brief.scope.desc')}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {activeServices.map((s) => {
                const active = draft.scope.includes(s.slug)
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleScope(s.slug)}
                    className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                      active
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
                        : 'border-themed hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        active ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed'
                      }`}
                    >
                      {active && <IconBase name="check" size={13} strokeWidth={3} />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-heading">{s.name}</span>
                      <span className="mt-0.5 block text-xs text-muted">{s.summary}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Etapa 2 — orçamento e prazo */}
        {step === 1 && (
          <div className="space-y-8">
            <div>
              <h2 className="text-lg font-bold text-heading">{t('brief.budget.title')}</h2>
              <p className="mt-1 text-sm text-muted">{t('brief.budget.desc')}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-4">
                {BUDGET_RANGES.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => patch({ budget: b })}
                    className={`h-12 rounded-xl border text-sm font-medium transition ${
                      draft.budget === b
                        ? 'border-brand-500 bg-brand-500 text-white'
                        : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-lg font-bold text-heading">{t('brief.deadline.title')}</h2>
              <div className="mt-5 flex flex-wrap gap-3">
                {DEADLINE_OPTIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => patch({ deadline: d })}
                    className={`h-11 rounded-xl border px-5 text-sm font-medium transition ${
                      draft.deadline === d
                        ? 'border-brand-500 bg-brand-500 text-white'
                        : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Etapa 3 — contato */}
        {step === 2 && (
          <div>
            <h2 className="text-lg font-bold text-heading">{t('brief.contact.title')}</h2>
            <p className="mt-1 text-sm text-muted">{t('brief.contact.desc')}</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="space-y-1.5">
                <span className="block text-sm font-medium text-heading">{t('contact.form.name')}</span>
                <input
                  value={draft.name}
                  onChange={(e) => patch({ name: e.target.value })}
                  className={inputClass}
                  placeholder="Ana Martins"
                />
              </label>
              <label className="space-y-1.5">
                <span className="block text-sm font-medium text-heading">{t('contact.form.email')}</span>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => patch({ email: e.target.value })}
                  className={inputClass}
                  placeholder="ana@empresa.com"
                />
              </label>
              <label className="space-y-1.5">
                <span className="block text-sm font-medium text-heading">{t('contact.form.company')}</span>
                <input
                  value={draft.company}
                  onChange={(e) => patch({ company: e.target.value })}
                  className={inputClass}
                  placeholder="Empresa"
                />
              </label>
              <label className="space-y-1.5">
                <span className="block text-sm font-medium text-heading">{t('contact.form.phone')}</span>
                <input
                  value={draft.phone}
                  onChange={(e) => patch({ phone: e.target.value })}
                  className={inputClass}
                  placeholder="(11) 90000-0000"
                />
              </label>
              <label className="space-y-1.5 sm:col-span-2">
                <span className="block text-sm font-medium text-heading">{t('brief.contact.details')}</span>
                <textarea
                  value={draft.message}
                  onChange={(e) => patch({ message: e.target.value })}
                  rows={4}
                  className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted"
                  placeholder={t('brief.contact.detailsPlaceholder')}
                />
              </label>
            </div>
          </div>
        )}

        {/* Etapa 4 — revisão */}
        {step === 3 && (
          <div>
            <h2 className="text-lg font-bold text-heading">{t('brief.review.title')}</h2>
            <p className="mt-1 text-sm text-muted">{t('brief.review.desc')}</p>
            <dl className="mt-6 divide-y divide-[color:var(--tx-border)] rounded-xl border border-themed">
              <div className="flex flex-wrap justify-between gap-2 px-4 py-3">
                <dt className="text-sm text-muted">{t('brief.review.scope')}</dt>
                <dd className="text-sm font-medium text-heading">
                  {chosen.map((s) => s.name).join(', ') || '—'}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 px-4 py-3">
                <dt className="text-sm text-muted">{t('brief.review.budget')}</dt>
                <dd className="text-sm font-medium text-heading">{draft.budget || '—'}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 px-4 py-3">
                <dt className="text-sm text-muted">{t('brief.review.deadline')}</dt>
                <dd className="text-sm font-medium text-heading">{draft.deadline || '—'}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2 px-4 py-3">
                <dt className="text-sm text-muted">{t('brief.review.contact')}</dt>
                <dd className="text-right text-sm font-medium text-heading">
                  {draft.name}
                  <span className="block text-xs font-normal text-muted">{draft.email}</span>
                </dd>
              </div>
              {draft.message && (
                <div className="px-4 py-3">
                  <dt className="text-sm text-muted">{t('brief.contact.details')}</dt>
                  <dd className="mt-1 text-sm text-body">{draft.message}</dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {/* Navegação */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-themed pt-6">
          <button
            type="button"
            onClick={back}
            disabled={step === 0}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
          >
            <IconBase name="chevron-left" size={16} />
            {t('common.back')}
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={next}
              disabled={!canAdvance(step)}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-40"
            >
              {t('common.next')}
              <IconBase name="chevron-right" size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              {t('brief.submit')}
              <IconBase name="check" size={16} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
