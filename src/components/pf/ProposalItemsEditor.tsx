import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import { formatCurrency } from '@/lib/format'
import type { ProposalItem } from '@/data/types'

interface Props {
  items: ProposalItem[]
  discount: number
  onChange: (items: ProposalItem[]) => void
  onDiscountChange: (discount: number) => void
  readOnly?: boolean
}

export default function ProposalItemsEditor({
  items,
  discount,
  onChange,
  onDiscountChange,
  readOnly = false,
}: Props) {
  const { t, i18n } = useTranslation()

  const subtotal = items.reduce((sum, i) => sum + i.qty * i.price, 0)
  const discountValue = (subtotal * discount) / 100
  const total = subtotal - discountValue

  const patch = (index: number, next: Partial<ProposalItem>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...next } : item)))
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-themed">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-themed text-left text-xs uppercase tracking-wider text-muted">
              <th className="px-4 py-3 font-medium">{t('proposals.item')}</th>
              <th className="w-20 px-4 py-3 font-medium">{t('proposals.qty')}</th>
              <th className="w-36 px-4 py-3 font-medium">{t('proposals.unitPrice')}</th>
              <th className="w-32 px-4 py-3 text-right font-medium">{t('proposals.lineTotal')}</th>
              {!readOnly && <th className="w-12 px-2 py-3" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-[color:var(--tx-border)]">
            {items.map((item, index) => (
              <tr key={index}>
                <td className="px-4 py-2">
                  {readOnly ? (
                    <span className="text-body">{item.description}</span>
                  ) : (
                    <input
                      value={item.description}
                      onChange={(e) => patch(index, { description: e.target.value })}
                      className="h-9 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring"
                    />
                  )}
                </td>
                <td className="px-4 py-2">
                  {readOnly ? (
                    <span className="text-body">{item.qty}</span>
                  ) : (
                    <input
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) => patch(index, { qty: Math.max(1, Number(e.target.value) || 1) })}
                      className="h-9 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring"
                    />
                  )}
                </td>
                <td className="px-4 py-2">
                  {readOnly ? (
                    <span className="text-body">{formatCurrency(item.price, i18n.language)}</span>
                  ) : (
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={item.price}
                      onChange={(e) => patch(index, { price: Math.max(0, Number(e.target.value) || 0) })}
                      className="h-9 w-full rounded-lg border border-themed bg-transparent px-3 text-sm text-body focus-ring"
                    />
                  )}
                </td>
                <td className="px-4 py-2 text-right font-medium text-heading">
                  {formatCurrency(item.qty * item.price, i18n.language)}
                </td>
                {!readOnly && (
                  <td className="px-2 py-2">
                    <button
                      type="button"
                      onClick={() => onChange(items.filter((_, i) => i !== index))}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
                      aria-label={t('common.remove')}
                    >
                      <IconBase name="trash" size={16} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={readOnly ? 4 : 5} className="px-4 py-6 text-center text-sm text-muted">
                  {t('proposals.noItems')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!readOnly && (
        <button
          type="button"
          onClick={() => onChange([...items, { description: '', qty: 1, price: 0 }])}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="plus" size={16} />
          {t('proposals.addItem')}
        </button>
      )}

      <div className="ml-auto w-full max-w-xs space-y-2 rounded-xl border border-themed p-4 text-sm">
        <div className="flex justify-between text-muted">
          <span>{t('proposals.subtotal')}</span>
          <span>{formatCurrency(subtotal, i18n.language)}</span>
        </div>
        <div className="flex items-center justify-between gap-3 text-muted">
          <span>{t('proposals.discount')}</span>
          {readOnly ? (
            <span>{discount}%</span>
          ) : (
            <input
              type="number"
              min={0}
              max={100}
              value={discount}
              onChange={(e) => onDiscountChange(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
              className="h-8 w-20 rounded-lg border border-themed bg-transparent px-2 text-right text-sm text-body focus-ring"
            />
          )}
        </div>
        <div className="flex justify-between border-t border-themed pt-2 text-base font-bold text-heading">
          <span>{t('proposals.total')}</span>
          <span>{formatCurrency(total, i18n.language)}</span>
        </div>
      </div>
    </div>
  )
}
