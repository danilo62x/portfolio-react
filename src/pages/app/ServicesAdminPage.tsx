import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/app/PageHeader'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import Badge from '@/components/ui/Badge'
import SwitchToggle from '@/components/ui/SwitchToggle'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePortfolioStore } from '@/stores/portfolio'
import { useUiStore } from '@/stores/ui'
import { formatCurrency } from '@/lib/format'
import type { Service, ServiceCategory } from '@/data/types'

const CATEGORIES: ServiceCategory[] = ['branding', 'web', 'produto', 'marketing', 'motion']
const ICONS = ['sparkles', 'globe', 'layers', 'shopping-bag', 'rocket', 'zap', 'chart', 'briefcase']

interface FormState {
  name: string
  category: ServiceCategory
  summary: string
  description: string
  deliverables: string
  priceFrom: number
  weeks: number
  icon: string
}

const EMPTY: FormState = {
  name: '',
  category: 'branding',
  summary: '',
  description: '',
  deliverables: '',
  priceFrom: 0,
  weeks: 4,
  icon: 'sparkles',
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export default function ServicesAdminPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('appNav.services'))

  const services = usePortfolioStore((s) => s.services)
  const addService = usePortfolioStore((s) => s.addService)
  const updateService = usePortfolioStore((s) => s.updateService)
  const removeService = usePortfolioStore((s) => s.removeService)
  const toggleActive = usePortfolioStore((s) => s.toggleServiceActive)
  const notify = useUiStore((s) => s.notifySuccess)

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)

  const startCreate = () => {
    setEditing(null)
    setForm(EMPTY)
    setOpen(true)
  }

  const startEdit = (service: Service) => {
    setEditing(service)
    setForm({
      name: service.name,
      category: service.category,
      summary: service.summary,
      description: service.description,
      deliverables: service.deliverables.join('\n'),
      priceFrom: service.priceFrom,
      weeks: service.weeks,
      icon: service.icon,
    })
    setOpen(true)
  }

  const save = () => {
    const deliverables = form.deliverables
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    if (editing) {
      updateService(editing.id, { ...form, deliverables, slug: slugify(form.name) })
      notify(t('servicesAdmin.updated'))
    } else {
      addService({ ...form, deliverables, slug: slugify(form.name) || `servico-${Date.now()}`, active: true })
      notify(t('servicesAdmin.created'))
    }
    setOpen(false)
  }

  const input = 'h-10 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring'

  return (
    <>
      <PageHeader
        title={t('servicesAdmin.title')}
        subtitle={t('servicesAdmin.subtitle')}
        action={
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} />
            {t('servicesAdmin.new')}
          </button>
        }
      />

      <div className="overflow-x-auto rounded-2xl border border-themed surface-card shadow-theme-sm">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-themed text-left text-xs uppercase tracking-wider text-muted">
              <th className="px-5 py-3 font-medium">{t('servicesAdmin.form.name')}</th>
              <th className="px-5 py-3 font-medium">{t('servicesAdmin.form.category')}</th>
              <th className="px-5 py-3 font-medium">{t('servicesAdmin.form.price')}</th>
              <th className="px-5 py-3 font-medium">{t('servicesAdmin.form.weeks')}</th>
              <th className="px-5 py-3 font-medium">{t('common.status')}</th>
              <th className="w-28 px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[color:var(--tx-border)]">
            {services.map((service) => (
              <tr key={service.id}>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                      <IconBase name={service.icon} size={17} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-heading">{service.name}</p>
                      <p className="truncate text-xs text-muted">{service.summary}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3">
                  <Badge color="gray">{t(`serviceCategories.${service.category}`)}</Badge>
                </td>
                <td className="px-5 py-3 text-body">{formatCurrency(service.priceFrom, i18n.language)}</td>
                <td className="px-5 py-3 text-muted">{t('services.weeks', { count: service.weeks })}</td>
                <td className="px-5 py-3">
                  <SwitchToggle checked={service.active} onChange={() => toggleActive(service.id)} size="sm" />
                </td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(service)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:text-brand-500"
                      aria-label={t('common.edit')}
                    >
                      <IconBase name="edit" size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        removeService(service.id)
                        notify(t('servicesAdmin.removed'))
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
                      aria-label={t('common.remove')}
                    >
                      <IconBase name="trash" size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ModalBase
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? t('servicesAdmin.editTitle') : t('servicesAdmin.newTitle')}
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
              disabled={!form.name.trim()}
              className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white disabled:opacity-40"
            >
              {t('common.save')}
            </button>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-medium text-heading">{t('servicesAdmin.form.name')}</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('servicesAdmin.form.category')}</span>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as ServiceCategory })}
              className={input}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t(`serviceCategories.${c}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('servicesAdmin.form.icon')}</span>
            <select
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              className={input}
            >
              {ICONS.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('servicesAdmin.form.price')}</span>
            <input
              type="number"
              min={0}
              step={500}
              value={form.priceFrom}
              onChange={(e) => setForm({ ...form, priceFrom: Number(e.target.value) || 0 })}
              className={input}
            />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-heading">{t('servicesAdmin.form.weeks')}</span>
            <input
              type="number"
              min={1}
              value={form.weeks}
              onChange={(e) => setForm({ ...form, weeks: Number(e.target.value) || 1 })}
              className={input}
            />
          </label>
          <label className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-medium text-heading">{t('servicesAdmin.form.summary')}</span>
            <input
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className={input}
            />
          </label>
          <label className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-medium text-heading">{t('servicesAdmin.form.description')}</span>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            />
          </label>
          <label className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-medium text-heading">
              {t('servicesAdmin.form.deliverables')}
            </span>
            <textarea
              value={form.deliverables}
              onChange={(e) => setForm({ ...form, deliverables: e.target.value })}
              rows={5}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            />
            <span className="block text-xs text-muted">{t('servicesAdmin.form.deliverablesHint')}</span>
          </label>
        </div>
      </ModalBase>
    </>
  )
}
