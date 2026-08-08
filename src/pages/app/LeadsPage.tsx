import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import LeadCard from '@/components/pf/LeadCard'
import { StagePill } from '@/components/pf/StatusPill'
import Drawer from '@/components/ui/Drawer'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePortfolioStore } from '@/stores/portfolio'
import { useUiStore } from '@/stores/ui'
import { formatDateTime } from '@/lib/format'
import { LEAD_STAGES, filterLeads, serviceBySlug } from '@/data/query'
import type { Lead, LeadSource, LeadStage } from '@/data/types'

const SOURCES: (LeadSource | 'all')[] = ['all', 'site', 'briefing', 'indicacao', 'social']

export default function LeadsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('appNav.leads'))

  const leads = usePortfolioStore((s) => s.leads)
  const services = usePortfolioStore((s) => s.services)
  const moveLeadStage = usePortfolioStore((s) => s.moveLeadStage)
  const removeLead = usePortfolioStore((s) => s.removeLead)
  const addProposal = usePortfolioStore((s) => s.addProposal)
  const notify = useUiStore((s) => s.notifySuccess)

  const [search, setSearch] = useState('')
  const [source, setSource] = useState<LeadSource | 'all'>('all')
  const [selected, setSelected] = useState<Lead | null>(null)
  const [dragOver, setDragOver] = useState<LeadStage | null>(null)

  const visible = useMemo(() => filterLeads(leads, { search, source }), [leads, search, source])
  const byStage = (stage: LeadStage) => visible.filter((l) => l.stage === stage)

  const onDragStart = (e: React.DragEvent, leadId: number) => {
    e.dataTransfer.setData('text/plain', String(leadId))
    e.dataTransfer.effectAllowed = 'move'
  }

  const onDrop = (e: React.DragEvent, stage: LeadStage) => {
    e.preventDefault()
    setDragOver(null)
    const id = Number(e.dataTransfer.getData('text/plain'))
    if (!id) return
    moveLeadStage(id, stage)
    notify(t('leads.moved', { stage: t(`leadStages.${stage}`) }))
  }

  const convert = (lead: Lead) => {
    const items = lead.scope
      .map((slug) => serviceBySlug(services, slug))
      .filter((s): s is NonNullable<typeof s> => Boolean(s))
      .map((s) => ({ description: s.name, qty: 1, price: s.priceFrom }))

    addProposal({
      leadId: lead.id,
      client: lead.company || lead.name,
      title: t('leads.proposalTitle', { name: lead.company || lead.name }),
      items: items.length > 0 ? items : [{ description: t('proposals.newItem'), qty: 1, price: 0 }],
      discount: 0,
      status: 'rascunho',
      validUntil: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
    })
    moveLeadStage(lead.id, 'proposta')
    setSelected(null)
    notify(t('leads.converted'))
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader title={t('leads.title')} subtitle={t('leads.subtitle')} />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative w-full lg:max-w-xs">
          <IconBase
            name="search"
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('leads.searchPlaceholder')}
            className="h-10 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 text-sm text-body focus-ring"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {SOURCES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSource(s)}
              className={`h-9 rounded-lg px-3 text-sm font-medium transition ${
                source === s
                  ? 'bg-brand-500 text-white'
                  : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {s === 'all' ? t('common.all') : t(`leadSources.${s}`)}
            </button>
          ))}
        </div>
        <span className="text-sm text-muted lg:ml-auto">{t('leads.count', { count: visible.length })}</span>
      </div>

      {/* Quadro por estágio */}
      <div className="flex-1 overflow-x-auto pb-2">
        <div className="grid min-w-[900px] grid-cols-5 gap-4">
          {LEAD_STAGES.map((stage) => {
            const rows = byStage(stage)
            return (
              <section
                key={stage}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOver(stage)
                }}
                onDragLeave={() => setDragOver(null)}
                onDrop={(e) => onDrop(e, stage)}
                className={`flex flex-col rounded-2xl border p-3 transition ${
                  dragOver === stage
                    ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/10'
                    : 'border-themed bg-gray-50/60 dark:bg-gray-900/30'
                }`}
              >
                <header className="mb-3 flex items-center justify-between gap-2">
                  <StagePill stage={stage} />
                  <span className="text-xs font-medium text-muted">{rows.length}</span>
                </header>
                <div className="flex flex-col gap-3">
                  {rows.map((lead) => (
                    <LeadCard key={lead.id} lead={lead} onOpen={setSelected} onDragStart={onDragStart} />
                  ))}
                  {rows.length === 0 && (
                    <p className="rounded-xl border border-dashed border-themed py-6 text-center text-xs text-muted">
                      {t('leads.emptyColumn')}
                    </p>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      </div>

      {/* Detalhe */}
      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.company || selected?.name}
        subtitle={selected ? formatDateTime(selected.createdAt, i18n.language) : undefined}
        width="max-w-lg"
        footer={
          selected && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => convert(selected)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <IconBase name="file-text" size={16} />
                {t('leads.convert')}
              </button>
              <button
                type="button"
                onClick={() => {
                  removeLead(selected.id)
                  setSelected(null)
                  notify(t('leads.removed'))
                }}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-error-500 transition hover:bg-error-50 dark:hover:bg-error-500/10"
              >
                <IconBase name="trash" size={16} />
                {t('common.remove')}
              </button>
            </div>
          )
        }
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap gap-2">
              <StagePill stage={selected.stage} />
              <Badge color="gray">{t(`leadSources.${selected.source}`)}</Badge>
            </div>

            <dl className="divide-y divide-[color:var(--tx-border)] rounded-xl border border-themed">
              {[
                ['contact.form.name', selected.name],
                ['contact.form.email', selected.email],
                ['contact.form.phone', selected.phone || '—'],
                ['contact.form.company', selected.company || '—'],
                ['brief.review.budget', selected.budget || '—'],
                ['brief.review.deadline', selected.deadline || '—'],
              ].map(([key, value]) => (
                <div key={key} className="flex justify-between gap-3 px-4 py-2.5">
                  <dt className="text-muted">{t(key)}</dt>
                  <dd className="text-right font-medium text-heading">{value}</dd>
                </div>
              ))}
            </dl>

            {selected.scope.length > 0 && (
              <div>
                <p className="text-xs uppercase tracking-wider text-muted">{t('brief.review.scope')}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selected.scope.map((slug) => (
                    <Badge key={slug} color="brand">
                      {serviceBySlug(services, slug)?.name ?? slug}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {selected.message && (
              <div>
                <p className="text-xs uppercase tracking-wider text-muted">{t('contact.form.message')}</p>
                <p className="mt-2 rounded-xl border border-themed p-3 leading-relaxed text-body">
                  {selected.message}
                </p>
              </div>
            )}

            <div>
              <p className="text-xs uppercase tracking-wider text-muted">{t('leads.changeStage')}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {LEAD_STAGES.map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => {
                      moveLeadStage(selected.id, stage)
                      setSelected({ ...selected, stage })
                    }}
                    className={`h-9 rounded-lg px-3 text-xs font-medium transition ${
                      selected.stage === stage
                        ? 'bg-brand-500 text-white'
                        : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    {t(`leadStages.${stage}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}
