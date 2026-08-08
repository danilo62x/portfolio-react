import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { FAQS } from '@/data/mock'

export default function FaqAccordion() {
  const { t } = useTranslation()
  const [open, setOpen] = useState<number | null>(FAQS[0]?.id ?? null)

  return (
    <div className="divide-y divide-[color:var(--tx-border)] overflow-hidden rounded-2xl border border-themed surface-card">
      {FAQS.map((faq) => {
        const isOpen = open === faq.id
        return (
          <div key={faq.id}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : faq.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left md:px-6"
            >
              <span className="text-sm font-semibold text-heading md:text-base">{t(faq.questionKey)}</span>
              <IconBase
                name="chevron-down"
                size={18}
                className={`shrink-0 text-muted transition ${isOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {isOpen && <p className="px-5 pb-5 text-sm leading-relaxed text-muted md:px-6">{t(faq.answerKey)}</p>}
          </div>
        )
      })}
    </div>
  )
}
