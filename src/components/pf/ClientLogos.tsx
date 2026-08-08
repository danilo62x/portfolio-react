import { CLIENTS } from '@/data/mock'

/** Faixa de "logos" desenhada em texto, sem depender de arquivos externos. */
export default function ClientLogos() {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-themed bg-[color:var(--tx-border)] sm:grid-cols-4">
      {CLIENTS.map((name) => (
        <div
          key={name}
          className="flex h-20 items-center justify-center surface-card px-4 text-base font-semibold uppercase tracking-[0.2em] text-muted transition hover:text-heading"
        >
          {name}
        </div>
      ))}
    </div>
  )
}
