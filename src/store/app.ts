import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    sidebar: {
      collapse: false
    }
  }),
  actions: {
    toggleSidebar() {
      this.sidebar.collapse = !this.sidebar.collapse
    }
  }
})