/** What the server's /admin routes return. */

export interface VisitSummary {
  days: { date: string; total: number; sources: Record<string, number> }[]
  total: number
  source: { name: string; count: number }[]
  referrer?: { name: string; count: number }[]
  campaign: { name: string; count: number }[]
  landing: { name: string; count: number }[]
}

export interface SubscriberCounts {
  total: number
  lists: Record<string, number>
  sources: Record<string, number>
  new7: number
  new30: number
  unsubscribed: number
}

export interface Overview {
  subscribers: SubscriberCounts | null
  visits: VisitSummary | null
}

export interface AdminLogo {
  id: string
  name: string
  url: string
}

export type ProductKind = 'pdf' | 'essay-review' | 'none'

export interface AdminProduct {
  id: string
  name: string
  description: string
  active: boolean
  price: { amount: number; currency: string; id: string } | null
  kind: ProductKind
  pdf: string
  link: string
  created: number
}
