import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import { ProposalPill } from '@/components/pf/StatusPill'
import ProposalItemsEditor from '@/components/pf/ProposalItemsEditor'
import Drawer from '@/components/ui/Drawer'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import EmptyState from '@/components/ui/EmptyState'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePortfolioStore } from '@/stores/portfolio'
import { useUiStore } from '@/stores/ui'
import { formatCurrency, formatDate } from '@/lib/format'
import { isExpired, proposalTotal } from '@/data/query'
import type { Proposal, ProposalStatus } from '@/data/types'

const STATUSES: (ProposalStatus | 'all')[] = ['all', 'rascunho', 'enviada', 'aceita', 'recusada']

export default function ProposalsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('appNav.proposals'))

  const proposals = usePortfolioStore((s) => s.proposals)
  const addProposal = usePortfolioStore((s) => s.addProposal)
  const updateProposal = usePortfolioStore((s) => s.updateProposal)
  const removeProposal = usePortfolioStore((s) => s.removeProposal)
  const notify = useUiStore((s) => s.notifySuccess)

  const [status, setStatus] = useState<ProposalStatus | 'all'>('all')
  const [openId, setOpenId] = useState<number | null>(null)

  const visible = useMemo(
    () => (status === 'all' ? proposals : proposals.filter((p) => p.status === status)),
    [proposals, status]
  )
  const current = proposals.find((p) => p.id === openId) ?? null

  const create = () => {
    const created = addProposal({
      leadId: null,
      client: '',
      title: t('proposals.newTitle'),
      items: [{ description: t('proposals.newItem'), qty: 1, price: 0 }],
      discount: 0,
      status: 'rascunho',
      validUntil: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
    })
    setOpenId(created.id)
  }

  const patch = (id: number, next: Partial<Proposal>) => updateProposal(id, next)

  return (
    <>
      <PageHeader
        title={t('proposals.title')}
        subtitle={t('proposals.subtitle')}
        action={
          <button
            type="button"
            onClick={create}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('proposals.new')}
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatus(s)}
            className={`h-9 rounded-lg px-3 text-sm font-medium transition ${
              status === s
                ? 'bg-brand-500 text-white'
                : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {s === 'all' ? t('common.all') : t(`proposalStatuses.${s}`)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState icon="file-text" title={t('proposals.emptyTitle')} description={t('proposals.emptyDesc')} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-themed surface-card shadow-theme-sm">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-themed text-left text-xs uppercase tracking-wider text-muted">
                <th className="px-5 py-3 font-medium">{t('proposals.code')}</th>
                <th className="px-5 py-3 font-medium">{t('proposals.client')}</th>
                <th className="px-5 py-3 font-medium">{t('proposals.titleColumn')}</th>
                <th className="px-5 py-3 font-medium">{t('proposals.validUntil')}</th>
                <th className="px-5 py-3 font-medium">{t('common.status')}</th>
                <th className="px-5 py-3 text-right font-medium">{t('proposals.total')}</th>
                <th className="w-12 px-2 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[color:var(--tx-border)]">
              {visible.map((p) => (
                <tr
                  key={p.id}
                  className="cursor-pointer transition hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  onClick={() => setOpenId(p.id)}
                >
                  <td className="px-5 py-3 font-medium text-heading">{p.code}</td>
                  <td className="px-5 py-3 text-body">{p.client || '—'}</td>
                  <td className="px-5 py-3 text-body">{p.title}</td>
                  <td className="px-5 py-3">
                    <span className="text-muted">{formatDate(p.validUntil, i18n.language)}</span>
                    {isExpired(p) && (
                      <span className="ml-2">
                        <Badge color="error">{t('proposals.expired')}</Badge>
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <ProposalPill status={p.status} />
                  </td>
                  <td className="px-5 py-3 text-right font-medium text-heading">
                    {formatCurrency(proposalTotal(p), i18n.language)}
                  </td>
                  <td className="px-2 py-3">
                    <IconBase name="chevron-right" size={16} className="text-muted" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Drawer
        open={current !== null}
        onClose={() => setOpenId(null)}
        title={current?.code}
        subtitle={current ? formatDate(current.createdAt, i18n.language) : undefined}
        width="max-w-3xl"
        footer={
          current && (
            <div className="flex flex-wrap items-center gap-2">
              {(['rascunho', 'enviada', 'aceita', 'recusada'] as ProposalStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    patch(current.id, { status: s })
                    notify(t('proposals.statusChanged', { status: t(`proposalStatuses.${s}`) }))
                  }}
                  className={`h-9 rounded-lg px-3 text-xs font-medium transition ${
                    current.status === s
                      ? 'bg-brand-500 text-white'
                      : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  {t(`proposalStatuses.${s}`)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  removeProposal(current.id)
                  setOpenId(null)
                  notify(t('proposals.removed'))
                }}
                className="ml-auto inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-xs font-medium text-error-500 transition hover:bg-error-50 dark:hover:bg-error-500/10"
              >
                <IconBase name="trash" size={14} />
                {t('common.remove')}
              </button>
            </div>
          )
        }
      >
        {current && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5">
                <span className="block text-sm font-medium text-heading">{t('proposals.client')}</span>
                <input
                  value={current.client}
                  onChange={(e) => patch(current.id, { client: e.target.value })}
                  className="h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring"
                />
              </label>
              <label className="space-y-1.5">
                <span className="block text-sm font-medium text-heading">{t('proposals.validUntil')}</span>
                <input
                  type="date"
                  value={current.validUntil.slice(0, 10)}
                  onChange={(e) => patch(current.id, { validUntil: e.target.value })}
                  className="h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring"
                />
              </label>
              <label className="space-y-1.5 sm:col-span-2">
                <span className="block text-sm font-medium text-heading">{t('proposals.titleColumn')}</span>
                <input
                  value={current.title}
                  onChange={(e) => patch(current.id, { title: e.target.value })}
                  className="h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring"
                />
              </label>
            </div>

            <ProposalItemsEditor
              items={current.items}
              discount={current.discount}
              onChange={(items) => patch(current.id, { items })}
              onDiscountChange={(discount) => patch(current.id, { discount })}
            />
          </div>
        )}
      </Drawer>
    </>
  )
}
