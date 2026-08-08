import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import KpiCard from '@/components/pf/KpiCard'
import { StagePill, ProposalPill } from '@/components/pf/StatusPill'
import ApexChart from '@/components/ui/ApexChart'
import IconBase from '@/components/ui/IconBase'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePortfolioStore } from '@/stores/portfolio'
import { formatCurrency, formatCompact, formatDate } from '@/lib/format'
import {
  leadFunnel,
  leadsThisMonth,
  openProposals,
  proposalTotal,
  recentLeads,
  revenueByService,
  winRate,
} from '@/data/query'
import { LEADS_SERIES, REVENUE_SERIES } from '@/data/mock'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('appNav.dashboard'))

  const leads = usePortfolioStore((s) => s.leads)
  const proposals = usePortfolioStore((s) => s.proposals)
  const services = usePortfolioStore((s) => s.services)
  const cases = usePortfolioStore((s) => s.cases)

  const monthLeads = leadsThisMonth(leads)
  const open = openProposals(proposals)
  const openValue = open.reduce((sum, p) => sum + proposalTotal(p), 0)
  const rate = winRate(proposals)
  const won = proposals.filter((p) => p.status === 'aceita').reduce((sum, p) => sum + proposalTotal(p), 0)

  const funnel = useMemo(() => leadFunnel(leads, proposals), [leads, proposals])
  const byService = useMemo(
    () => revenueByService(proposals, leads, services),
    [proposals, leads, services]
  )
  const latest = recentLeads(leads, 5)
  const maxFunnel = Math.max(1, ...funnel.map((f) => f.count))

  return (
    <>
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        action={
          <Link
            to="/app/orcamentos"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('dashboard.newProposal')}
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title={t('dashboard.kpi.leads')}
          value={monthLeads}
          icon="users"
          accent="brand"
          hint={t('dashboard.kpi.leadsHint')}
          trend="up"
          trendValue="+18%"
        />
        <KpiCard
          title={t('dashboard.kpi.openProposals')}
          value={open.length}
          icon="file-text"
          accent="warning"
          hint={formatCurrency(openValue, i18n.language)}
        />
        <KpiCard
          title={t('dashboard.kpi.winRate')}
          value={`${rate}%`}
          icon="trending-up"
          accent="success"
          hint={t('dashboard.kpi.winRateHint')}
        />
        <KpiCard
          title={t('dashboard.kpi.revenue')}
          value={formatCurrency(won, i18n.language)}
          icon="dollar"
          accent="info"
          hint={t('dashboard.kpi.revenueHint')}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm xl:col-span-2 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.charts.revenue')}</h2>
            <span className="text-xs text-muted">{t('dashboard.charts.lastMonths', { count: 8 })}</span>
          </div>
          <div className="mt-4">
            <ApexChart
              type="area"
              height={300}
              series={[
                { name: t('dashboard.charts.revenueSeries'), data: REVENUE_SERIES.map((p) => p.value) },
              ]}
              options={{
                xaxis: { categories: REVENUE_SERIES.map((p) => p.label) },
                yaxis: { labels: { formatter: (v: number) => formatCompact(v, i18n.language) } },
                fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
              }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
          <h2 className="text-base font-semibold text-heading">{t('dashboard.charts.leads')}</h2>
          <div className="mt-4">
            <ApexChart
              type="bar"
              height={300}
              series={[{ name: t('dashboard.charts.leadsSeries'), data: LEADS_SERIES.map((p) => p.value) }]}
              options={{
                xaxis: { categories: LEADS_SERIES.map((p) => p.label) },
                plotOptions: { bar: { borderRadius: 6, columnWidth: '55%' } },
              }}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        {/* Funil */}
        <div className="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
          <h2 className="text-base font-semibold text-heading">{t('dashboard.funnel.title')}</h2>
          <ul className="mt-5 space-y-4">
            {funnel.map((row) => (
              <li key={row.stage}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <StagePill stage={row.stage} />
                  <span className="font-medium text-heading">{row.count}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div
                    className="h-full rounded-full bg-brand-500"
                    style={{ width: `${(row.count / maxFunnel) * 100}%` }}
                  />
                </div>
                {row.amount > 0 && (
                  <p className="mt-1 text-xs text-muted">{formatCurrency(row.amount, i18n.language)}</p>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Receita por serviço */}
        <div className="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
          <h2 className="text-base font-semibold text-heading">{t('dashboard.byService.title')}</h2>
          {byService.length === 0 ? (
            <p className="mt-6 text-sm text-muted">{t('dashboard.byService.empty')}</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {byService.map((row) => (
                <li key={row.serviceId}>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-body">{row.name}</span>
                    <span className="shrink-0 font-medium text-heading">
                      {formatCurrency(row.amount, i18n.language)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <div className="h-full rounded-full bg-success-500" style={{ width: `${row.share}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Últimos leads */}
        <div className="rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-heading">{t('dashboard.latestLeads')}</h2>
            <Link to="/app/leads" className="text-xs font-medium text-brand-600 dark:text-brand-400">
              {t('common.viewAll')}
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-[color:var(--tx-border)]">
            {latest.map((lead) => (
              <li key={lead.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-heading">{lead.company || lead.name}</p>
                  <p className="truncate text-xs text-muted">{formatDate(lead.createdAt, i18n.language)}</p>
                </div>
                <StagePill stage={lead.stage} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Propostas abertas */}
      <div className="mt-6 rounded-2xl border border-themed surface-card p-5 shadow-theme-sm md:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-heading">{t('dashboard.openProposals')}</h2>
          <Link to="/app/orcamentos" className="text-xs font-medium text-brand-600 dark:text-brand-400">
            {t('common.viewAll')}
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-themed text-left text-xs uppercase tracking-wider text-muted">
                <th className="py-2 pr-4 font-medium">{t('proposals.code')}</th>
                <th className="py-2 pr-4 font-medium">{t('proposals.client')}</th>
                <th className="py-2 pr-4 font-medium">{t('proposals.validUntil')}</th>
                <th className="py-2 pr-4 font-medium">{t('common.status')}</th>
                <th className="py-2 text-right font-medium">{t('proposals.total')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[color:var(--tx-border)]">
              {open.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4 font-medium text-heading">{p.code}</td>
                  <td className="py-3 pr-4 text-body">{p.client}</td>
                  <td className="py-3 pr-4 text-muted">{formatDate(p.validUntil, i18n.language)}</td>
                  <td className="py-3 pr-4">
                    <ProposalPill status={p.status} />
                  </td>
                  <td className="py-3 text-right font-medium text-heading">
                    {formatCurrency(proposalTotal(p), i18n.language)}
                  </td>
                </tr>
              ))}
              {open.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-muted">
                    {t('dashboard.noOpenProposals')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-6 text-xs text-muted">
        {t('dashboard.caseCount', { count: cases.filter((c) => c.published).length })}
      </p>
    </>
  )
}
