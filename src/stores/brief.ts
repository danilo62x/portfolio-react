import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface BriefDraft {
  scope: string[]
  budget: string
  deadline: string
  name: string
  email: string
  company: string
  phone: string
  message: string
}

const EMPTY: BriefDraft = {
  scope: [],
  budget: '',
  deadline: '',
  name: '',
  email: '',
  company: '',
  phone: '',
  message: '',
}

interface BriefState {
  step: number
  draft: BriefDraft
  submitted: boolean

  setStep: (step: number) => void
  next: () => void
  back: () => void
  patch: (patch: Partial<BriefDraft>) => void
  toggleScope: (slug: string) => void
  markSubmitted: () => void
  reset: () => void
  /** Etapa preenchida o bastante para avançar. */
  canAdvance: (step: number) => boolean
}

export const STEPS = ['brief.steps.scope', 'brief.steps.budget', 'brief.steps.contact', 'brief.steps.review']

export const useBriefStore = create<BriefState>()(
  persist(
    (set, get) => ({
      step: 0,
      draft: { ...EMPTY },
      submitted: false,

      setStep(step) {
        set({ step: Math.max(0, Math.min(STEPS.length - 1, step)) })
      },
      next() {
        get().setStep(get().step + 1)
      },
      back() {
        get().setStep(get().step - 1)
      },
      patch(patch) {
        set({ draft: { ...get().draft, ...patch } })
      },
      toggleScope(slug) {
        const scope = get().draft.scope
        set({
          draft: {
            ...get().draft,
            scope: scope.includes(slug) ? scope.filter((s) => s !== slug) : [...scope, slug],
          },
        })
      },
      markSubmitted() {
        set({ submitted: true })
      },
      reset() {
        set({ step: 0, draft: { ...EMPTY }, submitted: false })
      },
      canAdvance(step) {
        const d = get().draft
        if (step === 0) return d.scope.length > 0
        if (step === 1) return Boolean(d.budget && d.deadline)
        if (step === 2) return Boolean(d.name.trim() && /.+@.+\..+/.test(d.email))
        return true
      },
    }),
    { name: 'pf-brief' }
  )
)
