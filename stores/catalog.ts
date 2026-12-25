import { defineStore } from 'pinia'
import type { Category, Sport } from '~/types'

export const useCatalogStore = defineStore('catalog', {
  state: () => ({
    categories: [] as Category[],
    sports: [] as Sport[],
    cmsNav: null as Record<string, Array<{ slug: string; title: string }>> | null,
  }),
  getters: {
    categoryName: (s) => (slug: string) =>
      s.categories.flatMap((c) => [c, ...(c.children || [])]).find((c) => c.slug === slug)?.name,
    sportName: (s) => (slug: string) => s.sports.find((sport) => sport.slug === slug)?.name,
  },
  actions: {
    async loadNav() {
      const { api } = useApi()
      const [categories, sports, cmsNav] = await Promise.all([
        api<Category[]>('/catalog/categories'),
        api<Sport[]>('/catalog/sports'),
        api<Record<string, Array<{ slug: string; title: string }>>>('/cms'),
      ])
      this.categories = categories
      this.sports = sports
      this.cmsNav = cmsNav
    },
  },
})
