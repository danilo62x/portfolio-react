import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { PROCESS } from '@/data/mock'

export default function ProcessSteps() {
  const { t } = useTranslation()
  return (
    <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
      {PROCESS.map((step, i) => (
        <li key={step.step} className="relative">
          {i < PROCESS.length - 1 && (
            <span className="absolute left-6 top-12 hidden h-px w-full bg-[color:var(--tx-border)] lg:block" />
          )}
          <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-themed surface-card text-brand-500">
            <IconBase name={step.icon} size={22} />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-brand-500">
            {String(step.step).padStart(2, '0')}
          </p>
          <h3 className="mt-1 text-base font-bold text-heading">{t(step.titleKey)}</h3>
          <p className="mt-1.5 text-sm text-muted">{t(step.descKey)}</p>
        </li>
      ))}
    </ol>
  )
}
