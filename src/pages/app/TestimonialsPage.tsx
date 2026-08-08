import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import EmptyState from '@/components/ui/EmptyState'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePortfolioStore } from '@/stores/portfolio'
import { useUiStore } from '@/stores/ui'
import { pfImage } from '@/data/mock'
import type { Testimonial } from '@/data/types'

interface FormState {
  author: string
  role: string
  company: string
  quote: string
  rating: number
  caseId: number | null
}

const EMPTY: FormState = { author: '', role: '', company: '', quote: '', rating: 5, caseId: null }

export default function TestimonialsPage() {
  const { t } = useTranslation()
  usePageTitle(t('appNav.testimonials'))

  const testimonials = usePortfolioStore((s) => s.testimonials)
  const cases = usePortfolioStore((s) => s.cases)
  const addTestimonial = usePortfolioStore((s) => s.addTestimonial)
  const updateTestimonial = usePortfolioStore((s) => s.updateTestimonial)
  const removeTestimonial = usePortfolioStore((s) => s.removeTestimonial)
  const toggleApproved = usePortfolioStore((s) => s.toggleApproved)
  const notify = useUiStore((s) => s.notifySuccess)

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Testimonial | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending'>('all')

  const visible = testimonials.filter((row) =>
    filter === 'all' ? true : filter === 'approved' ? row.approved : !row.approved
  )

  const startCreate = () => {
    setEditing(null)
    setForm(EMPTY)
    setOpen(true)
  }

  const startEdit = (row: Testimonial) => {
    setEditing(row)
    setForm({
      author: row.author,
      role: row.role,
      company: row.company,
      quote: row.quote,
      rating: row.rating,
      caseId: row.caseId,
    })
    setOpen(true)
  }

  const save = () => {
    if (editing) {
      updateTestimonial(editing.id, form)
      notify(t('testimonials.updated'))
    } else {
      addTestimonial({ ...form, avatar: pfImage(`testi-${form.author || Date.now()}`, 120, 120), approved: false })
      notify(t('testimonials.created'))
    }
    setOpen(false)
  }

  const input = 'h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

  return (
    <>
      <PageHeader
        title={t('testimonials.title')}
        subtitle={t('testimonials.subtitle')}
        action={
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('testimonials.new')}
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {(['all', 'approved', 'pending'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`h-9 rounded-lg px-3 text-sm font-medium transition ${
              filter === f
                ? 'bg-brand-500 text-white'
                : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {t(`testimonials.filters.${f}`)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon="message-circle"
          title={t('testimonials.emptyTitle')}
          description={t('testimonials.emptyDesc')}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((row) => (
            <article key={row.id} className="flex flex-col rounded-2xl border border-themed surface-card p-5 shadow-theme-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img src={row.avatar} alt={row.author} loading="lazy" className="h-10 w-10 rounded-full object-cover" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-heading">{row.author}</p>
                    <p className="truncate text-xs text-muted">
                      {row.role} · {row.company}
                    </p>
                  </div>
                </div>
                <Badge color={row.approved ? 'success' : 'warning'} dot>
                  {row.approved ? t('testimonials.approved') : t('testimonials.pending')}
                </Badge>
              </div>

              <div className="mt-3 flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <IconBase
                    key={i}
                    name="star"
                    size={14}
                    className={i < row.rating ? 'text-warning-500' : 'text-gray-300 dark:text-gray-700'}
                  />
                ))}
              </div>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-body">“{row.quote}”</p>

              {row.caseId && (
                <p className="mt-3 text-xs text-muted">
                  {t('testimonials.linkedCase')}: {cases.find((c) => c.id === row.caseId)?.title ?? '—'}
                </p>
              )}

              <div className="mt-4 flex gap-2 border-t border-themed pt-4">
                <button
                  type="button"
                  onClick={() => {
                    toggleApproved(row.id)
                    notify(row.approved ? t('testimonials.unapproved') : t('testimonials.approvedMsg'))
                  }}
                  className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <IconBase name={row.approved ? 'eye-off' : 'check-circle'} size={15} />
                  {row.approved ? t('testimonials.unapprove') : t('testimonials.approve')}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(row)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-500"
                  aria-label={t('common.edit')}
                >
                  <IconBase name="edit" size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    removeTestimonial(row.id)
                    notify(t('testimonials.removed'))
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
                  aria-label={t('common.remove')}
                >
                  <IconBase name="trash" size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ModalBase
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? t('testimonials.editTitle') : t('testimonials.newTitle')}
        size="lg"
        footer={
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body"
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!form.author.trim() || !form.quote.trim()}
              className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white disabled:opacity-40"
            >
              {t('common.save')}
            </button>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('testimonials.form.author')}</span>
            <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className={input} />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('testimonials.form.role')}</span>
            <input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={input} />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('testimonials.form.company')}</span>
            <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className={input} />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('testimonials.form.rating')}</span>
            <select
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
              className={input}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-medium text-heading">{t('testimonials.form.case')}</span>
            <select
              value={form.caseId ?? ''}
              onChange={(e) => setForm({ ...form, caseId: e.target.value ? Number(e.target.value) : null })}
              className={input}
            >
              <option value="">{t('testimonials.form.noCase')}</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-medium text-heading">{t('testimonials.form.quote')}</span>
            <textarea
              value={form.quote}
              onChange={(e) => setForm({ ...form, quote: e.target.value })}
              rows={4}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            />
          </label>
        </div>
      </ModalBase>
    </>
  )
}
