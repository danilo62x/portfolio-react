import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import SwitchToggle from '@/components/ui/SwitchToggle'
import EmptyState from '@/components/ui/EmptyState'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePortfolioStore } from '@/stores/portfolio'
import { useUiStore } from '@/stores/ui'
import { pfImage } from '@/data/mock'
import type { CaseCategory, CaseStudy } from '@/data/types'

const CATEGORIES: CaseCategory[] = ['branding', 'web', 'app', 'ecommerce', 'campanha']

interface FormState {
  title: string
  client: string
  category: CaseCategory
  year: number
  summary: string
  challenge: string
  solution: string
  tags: string
}

const EMPTY: FormState = {
  title: '',
  client: '',
  category: 'branding',
  year: new Date().getFullYear(),
  summary: '',
  challenge: '',
  solution: '',
  tags: '',
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export default function CasesAdminPage() {
  const { t } = useTranslation()
  usePageTitle(t('appNav.cases'))

  const cases = usePortfolioStore((s) => s.cases)
  const addCase = usePortfolioStore((s) => s.addCase)
  const updateCase = usePortfolioStore((s) => s.updateCase)
  const removeCase = usePortfolioStore((s) => s.removeCase)
  const togglePublished = usePortfolioStore((s) => s.togglePublished)
  const toggleFeatured = usePortfolioStore((s) => s.toggleFeatured)
  const notify = useUiStore((s) => s.notifySuccess)

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<CaseStudy | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)

  const startCreate = () => {
    setEditing(null)
    setForm(EMPTY)
    setOpen(true)
  }

  const startEdit = (study: CaseStudy) => {
    setEditing(study)
    setForm({
      title: study.title,
      client: study.client,
      category: study.category,
      year: study.year,
      summary: study.summary,
      challenge: study.challenge,
      solution: study.solution,
      tags: study.tags.join(', '),
    })
    setOpen(true)
  }

  const save = () => {
    const tags = form.tags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    if (editing) {
      updateCase(editing.id, { ...form, tags, slug: slugify(form.title) })
      notify(t('casesAdmin.updated'))
    } else {
      const slug = slugify(form.title) || `case-${Date.now()}`
      addCase({
        ...form,
        slug,
        tags,
        cover: pfImage(slug),
        gallery: [pfImage(`${slug}-1`), pfImage(`${slug}-2`)],
        results: [],
        serviceIds: [],
        featured: false,
        published: false,
      })
      notify(t('casesAdmin.created'))
    }
    setOpen(false)
  }

  const input = 'h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

  return (
    <>
      <PageHeader
        title={t('casesAdmin.title')}
        subtitle={t('casesAdmin.subtitle')}
        action={
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('casesAdmin.new')}
          </button>
        }
      />

      {cases.length === 0 ? (
        <EmptyState icon="briefcase" title={t('casesAdmin.emptyTitle')} description={t('casesAdmin.emptyDesc')} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cases.map((study) => (
            <article
              key={study.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-themed surface-card shadow-theme-sm"
            >
              <div className="relative aspect-16/9">
                <img src={study.cover} alt={study.title} loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute left-3 top-3 flex gap-2">
                  <Badge color={study.published ? 'success' : 'gray'} variant="solid">
                    {study.published ? t('casesAdmin.published') : t('casesAdmin.draft')}
                  </Badge>
                  {study.featured && (
                    <Badge color="warning" variant="solid" icon="star">
                      {t('casesAdmin.featured')}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs uppercase tracking-wider text-muted">
                  {study.client} · {study.year}
                </p>
                <h3 className="mt-1 text-base font-bold text-heading">{study.title}</h3>
                <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted">{study.summary}</p>

                <div className="mt-4 space-y-3 border-t border-themed pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-body">{t('casesAdmin.publishedLabel')}</span>
                    <SwitchToggle checked={study.published} onChange={() => togglePublished(study.id)} size="sm" />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-body">{t('casesAdmin.featuredLabel')}</span>
                    <SwitchToggle checked={study.featured} onChange={() => toggleFeatured(study.id)} size="sm" />
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(study)}
                    className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-themed text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <IconBase name="edit" size={15} />
                    {t('common.edit')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      removeCase(study.id)
                      notify(t('casesAdmin.removed'))
                    }}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
                    aria-label={t('common.remove')}
                  >
                    <IconBase name="trash" size={15} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ModalBase
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? t('casesAdmin.editTitle') : t('casesAdmin.newTitle')}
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
              disabled={!form.title.trim()}
              className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white disabled:opacity-40"
            >
              {t('common.save')}
            </button>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-medium text-heading">{t('casesAdmin.form.title')}</span>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={input}
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('casesAdmin.form.client')}</span>
            <input
              value={form.client}
              onChange={(e) => setForm({ ...form, client: e.target.value })}
              className={input}
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('casesAdmin.form.year')}</span>
            <input
              type="number"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: Number(e.target.value) || form.year })}
              className={input}
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('casesAdmin.form.category')}</span>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as CaseCategory })}
              className={input}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t(`caseCategories.${c}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('casesAdmin.form.tags')}</span>
            <input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="Marca, Web"
              className={input}
            />
          </label>
          <label className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-medium text-heading">{t('casesAdmin.form.summary')}</span>
            <textarea
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              rows={2}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            />
          </label>
          <label className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-medium text-heading">{t('casesAdmin.form.challenge')}</span>
            <textarea
              value={form.challenge}
              onChange={(e) => setForm({ ...form, challenge: e.target.value })}
              rows={3}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            />
          </label>
          <label className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-medium text-heading">{t('casesAdmin.form.solution')}</span>
            <textarea
              value={form.solution}
              onChange={(e) => setForm({ ...form, solution: e.target.value })}
              rows={3}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            />
          </label>
        </div>
      </ModalBase>
    </>
  )
}
