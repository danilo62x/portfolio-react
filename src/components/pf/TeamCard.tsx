import type { TeamMember } from '@/data/types'

export default function TeamCard({ member }: { member: TeamMember }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-themed surface-card shadow-theme-sm">
      <div className="aspect-square overflow-hidden">
        <img src={member.photo} alt={member.name} loading="lazy" className="h-full w-full object-cover" />
      </div>
      <div className="p-5">
        <h3 className="text-base font-bold text-heading">{member.name}</h3>
        <p className="text-sm text-brand-600 dark:text-brand-400">{member.role}</p>
        <p className="mt-2 text-sm text-muted">{member.bio}</p>
        <div className="mt-3 flex flex-wrap gap-3">
          {member.links.map((link) => (
            <a key={link.label} href={link.url} className="text-xs font-medium text-muted transition hover:text-brand-500">
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
