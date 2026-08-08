import IconBase from '@/components/ui/IconBase'
import type { Testimonial } from '@/data/types'

export default function TestimonialCard({ item }: { item: Testimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-themed surface-card p-6 shadow-theme-sm">
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <IconBase
            key={i}
            name="star"
            size={16}
            className={i < item.rating ? 'text-warning-500' : 'text-gray-300 dark:text-gray-700'}
          />
        ))}
      </div>
      <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-body">“{item.quote}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-themed pt-4">
        <img src={item.avatar} alt={item.author} loading="lazy" className="h-10 w-10 rounded-full object-cover" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-heading">{item.author}</p>
          <p className="truncate text-xs text-muted">
            {item.role} · {item.company}
          </p>
        </div>
      </figcaption>
    </figure>
  )
}
