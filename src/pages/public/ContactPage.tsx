import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { TextField, TextAreaField, SelectField } from '@/components/ui/FormikField'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import { usePortfolioStore } from '@/stores/portfolio'

const CHANNELS = [
  { icon: 'mail', labelKey: 'contact.channels.email', value: 'oi@estudionorte.com' },
  { icon: 'phone', labelKey: 'contact.channels.phone', value: '+55 11 4002-8922' },
  { icon: 'map-pin', labelKey: 'contact.channels.address', value: 'Rua Aurora, 340 — São Paulo, SP' },
  { icon: 'clock', labelKey: 'contact.channels.hours', value: 'Seg a sex, 9h às 18h' },
]

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.contact'))

  const notifySuccess = useUiStore((s) => s.notifySuccess)
  const services = usePortfolioStore((s) => s.services)
  const addLead = usePortfolioStore((s) => s.addLead)

  const schema = Yup.object({
    name: Yup.string().required(t('validation.required')),
    email: Yup.string().email(t('validation.email')).required(t('validation.required')),
    company: Yup.string(),
    phone: Yup.string(),
    service: Yup.string(),
    message: Yup.string().min(10, t('validation.min', { count: 10 })).required(t('validation.required')),
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16 lg:px-8">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-500">{t('contact.eyebrow')}</p>
        <h1 className="mt-2 font-bold text-heading text-title-sm sm:text-title-md">{t('contact.title')}</h1>
        <p className="mt-3 text-muted">{t('contact.subtitle')}</p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-themed surface-card p-6 shadow-theme-sm md:p-8">
            <Formik
              initialValues={{ name: '', email: '', company: '', phone: '', service: '', message: '' }}
              validationSchema={schema}
              onSubmit={(values, { resetForm }) => {
                addLead({
                  name: values.name,
                  email: values.email,
                  company: values.company,
                  phone: values.phone,
                  budget: '',
                  scope: values.service ? [values.service] : [],
                  deadline: '',
                  message: values.message,
                  source: 'site',
                })
                notifySuccess(t('contact.success'))
                resetForm()
              }}
            >
              {({ isSubmitting }) => (
                <Form className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField name="name" label={t('contact.form.name')} placeholder="Ana Martins" />
                    <TextField name="email" label={t('contact.form.email')} type="email" placeholder="ana@empresa.com" />
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField name="company" label={t('contact.form.company')} placeholder="Empresa" />
                    <TextField name="phone" label={t('contact.form.phone')} placeholder="(11) 90000-0000" />
                  </div>
                  <SelectField name="service" label={t('contact.form.service')}>
                    <option value="">{t('contact.form.servicePlaceholder')}</option>
                    {services
                      .filter((s) => s.active)
                      .map((s) => (
                        <option key={s.id} value={s.slug}>
                          {s.name}
                        </option>
                      ))}
                  </SelectField>
                  <TextAreaField
                    name="message"
                    label={t('contact.form.message')}
                    rows={5}
                    placeholder={t('contact.form.messagePlaceholder')}
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
                  >
                    {t('contact.form.submit')}
                    <IconBase name="arrow-right" size={18} />
                  </button>
                </Form>
              )}
            </Formik>
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-2">
          {CHANNELS.map((c) => (
            <div key={c.labelKey} className="flex gap-4 rounded-2xl border border-themed surface-card p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={c.icon} size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-muted">{t(c.labelKey)}</p>
                <p className="mt-1 text-sm font-medium text-heading">{c.value}</p>
              </div>
            </div>
          ))}

          <div className="overflow-hidden rounded-2xl border border-themed">
            <div className="flex h-48 items-center justify-center bg-gray-100 text-muted dark:bg-gray-800">
              <div className="text-center">
                <IconBase name="map-pin" size={28} className="mx-auto" />
                <p className="mt-2 text-xs">{t('contact.mapPlaceholder')}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
