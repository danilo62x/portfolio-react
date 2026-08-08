import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { CASES, LEADS, PROPOSALS, SERVICES, TEAM, TESTIMONIALS } from '@/data/mock'
import type {
  CaseStudy,
  Lead,
  LeadStage,
  Proposal,
  Service,
  TeamMember,
  Testimonial,
} from '@/data/types'

interface PortfolioState {
  services: Service[]
  cases: CaseStudy[]
  team: TeamMember[]
  testimonials: Testimonial[]
  leads: Lead[]
  proposals: Proposal[]

  // Serviços
  addService: (data: Omit<Service, 'id'>) => Service
  updateService: (id: number, patch: Partial<Service>) => void
  removeService: (id: number) => void
  toggleServiceActive: (id: number) => void

  // Cases
  addCase: (data: Omit<CaseStudy, 'id'>) => CaseStudy
  updateCase: (id: number, patch: Partial<CaseStudy>) => void
  removeCase: (id: number) => void
  togglePublished: (id: number) => void
  toggleFeatured: (id: number) => void

  // Depoimentos
  addTestimonial: (data: Omit<Testimonial, 'id'>) => Testimonial
  updateTestimonial: (id: number, patch: Partial<Testimonial>) => void
  removeTestimonial: (id: number) => void
  toggleApproved: (id: number) => void

  // Leads
  addLead: (data: Omit<Lead, 'id' | 'createdAt' | 'stage'> & { stage?: LeadStage }) => Lead
  updateLead: (id: number, patch: Partial<Lead>) => void
  moveLeadStage: (id: number, stage: LeadStage) => void
  removeLead: (id: number) => void

  // Propostas
  addProposal: (data: Omit<Proposal, 'id' | 'code' | 'createdAt'>) => Proposal
  updateProposal: (id: number, patch: Partial<Proposal>) => void
  removeProposal: (id: number) => void

  reset: () => void
}

const nextId = (rows: { id: number }[]) => (rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1)

function nextProposalCode(rows: Proposal[]): string {
  const year = new Date().getFullYear()
  const seq = rows.filter((p) => p.code.includes(String(year))).length + 1
  return `PRO-${year}-${String(seq).padStart(3, '0')}`
}

const seed = () => ({
  services: SERVICES.map((s) => ({ ...s })),
  cases: CASES.map((c) => ({ ...c, gallery: [...c.gallery], results: c.results.map((r) => ({ ...r })) })),
  team: TEAM.map((m) => ({ ...m })),
  testimonials: TESTIMONIALS.map((t) => ({ ...t })),
  leads: LEADS.map((l) => ({ ...l, scope: [...l.scope] })),
  proposals: PROPOSALS.map((p) => ({ ...p, items: p.items.map((i) => ({ ...i })) })),
})

export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set, get) => ({
      ...seed(),

      // ---- Serviços ----
      addService(data) {
        const service: Service = { ...data, id: nextId(get().services) }
        set({ services: [...get().services, service] })
        return service
      },
      updateService(id, patch) {
        set({ services: get().services.map((s) => (s.id === id ? { ...s, ...patch } : s)) })
      },
      removeService(id) {
        set({ services: get().services.filter((s) => s.id !== id) })
      },
      toggleServiceActive(id) {
        set({ services: get().services.map((s) => (s.id === id ? { ...s, active: !s.active } : s)) })
      },

      // ---- Cases ----
      addCase(data) {
        const study: CaseStudy = { ...data, id: nextId(get().cases) }
        set({ cases: [study, ...get().cases] })
        return study
      },
      updateCase(id, patch) {
        set({ cases: get().cases.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
      },
      removeCase(id) {
        set({ cases: get().cases.filter((c) => c.id !== id) })
      },
      togglePublished(id) {
        set({ cases: get().cases.map((c) => (c.id === id ? { ...c, published: !c.published } : c)) })
      },
      toggleFeatured(id) {
        set({ cases: get().cases.map((c) => (c.id === id ? { ...c, featured: !c.featured } : c)) })
      },

      // ---- Depoimentos ----
      addTestimonial(data) {
        const row: Testimonial = { ...data, id: nextId(get().testimonials) }
        set({ testimonials: [...get().testimonials, row] })
        return row
      },
      updateTestimonial(id, patch) {
        set({ testimonials: get().testimonials.map((t) => (t.id === id ? { ...t, ...patch } : t)) })
      },
      removeTestimonial(id) {
        set({ testimonials: get().testimonials.filter((t) => t.id !== id) })
      },
      toggleApproved(id) {
        set({
          testimonials: get().testimonials.map((t) => (t.id === id ? { ...t, approved: !t.approved } : t)),
        })
      },

      // ---- Leads ----
      addLead(data) {
        const lead: Lead = {
          ...data,
          stage: data.stage ?? 'novo',
          id: nextId(get().leads),
          createdAt: new Date().toISOString(),
        }
        set({ leads: [lead, ...get().leads] })
        return lead
      },
      updateLead(id, patch) {
        set({ leads: get().leads.map((l) => (l.id === id ? { ...l, ...patch } : l)) })
      },
      moveLeadStage(id, stage) {
        set({ leads: get().leads.map((l) => (l.id === id ? { ...l, stage } : l)) })
      },
      removeLead(id) {
        set({ leads: get().leads.filter((l) => l.id !== id) })
      },

      // ---- Propostas ----
      addProposal(data) {
        const proposal: Proposal = {
          ...data,
          id: nextId(get().proposals),
          code: nextProposalCode(get().proposals),
          createdAt: new Date().toISOString(),
        }
        set({ proposals: [proposal, ...get().proposals] })
        return proposal
      },
      updateProposal(id, patch) {
        set({ proposals: get().proposals.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
      },
      removeProposal(id) {
        set({ proposals: get().proposals.filter((p) => p.id !== id) })
      },

      reset() {
        set(seed())
      },
    }),
    { name: 'pf-data' }
  )
)
