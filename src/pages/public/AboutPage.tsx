import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import TeamCard from '@/components/pf/TeamCard'
import ClientLogos from '@/components/pf/ClientLogos'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePortfolioStore } from '@/stores/portfolio'
import { pfImage } from '@/data/mock'

const VALUES = [
  { icon: 'search', titleKey: 'about.values.v1.title', descKey: 'about.values.v1.desc' },
  { icon: 'users', titleKey: 'about.values.v2.title', descKey: 'about.values.v2.desc' },
  { icon: 'chart', titleKey: 'about.values.v3.title', descKey: 'about.values.v3.desc' },
  { icon: 'shield-check', titleKey: 'about.values.v4.title', descKey: 'about.values.v4.desc' },
]

const TIMELINE = [
  { year: '2012', key: 'about.timeline.t1' },
  { year: '2016', key: 'about.timeline.t2' },
  { year: '2020', key: 'about.timeline.t3' },
  { year: '2023', key: 'about.timeline.t4' },
  { year: '2026', key: 'about.timeline.t5' },
]

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.about'))
  const team = usePortfolioStore((s) => s.team)

  return (
    <div>
      <header className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">
              {t('about.eyebrow')}
            </p>
            <h1 className="mt-2 font-bold text-heading text-title-sm sm:text-title-md">{t('about.title')}</h1>
            <p className="mt-4 text-muted">{t('about.p1')}</p>
            <p className="mt-3 text-muted">{t('about.p2')}</p>
          </div>
          <img
            src={pfImage('studio-hero', 960, 720)}
            alt=""
            className="aspect-4/3 w-full rounded-2xl object-cover shadow-theme-lg"
          />
        </div>
      </header>

      <section className="border-y border-themed surface-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="font-bold text-heading text-title-sm">{t('about.valuesTitle')}</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.titleKey} className="rounded-2xl border border-themed p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={v.icon} size={20} />
                </span>
                <h3 className="mt-4 text-base font-bold text-heading">{t(v.titleKey)}</h3>
                <p className="mt-2 text-sm text-muted">{t(v.descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-bold text-heading text-title-sm">{t('about.teamTitle')}</h2>
        <p className="mt-3 max-w-2xl text-muted">{t('about.teamSubtitle')}</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <TeamCard key={member.id} member={member} />
          ))}
        </div>
      </section>

      <section className="border-y border-themed bg-gray-50 dark:bg-gray-900/40">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="font-bold text-heading text-title-sm">{t('about.timelineTitle')}</h2>
          <ol className="mt-8 space-y-6 border-l border-themed pl-6">
            {TIMELINE.map((item) => (
              <li key={item.year} className="relative">
                <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-brand-500 bg-[color:var(--tx-body-bg)]" />
                <p className="text-sm font-semibold text-brand-500">{item.year}</p>
                <p className="mt-1 text-sm text-muted">{t(item.key)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-muted">{t('home.clients.title')}</p>
        <div className="mt-8">
          <ClientLogos />
        </div>
        <div className="mt-12 text-center">
          <Link
            to="/contato"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {t('about.cta')}
            <IconBase name="arrow-right" size={18} />
          </Link>
        </div>
      </section>
    </div>
  )
}
