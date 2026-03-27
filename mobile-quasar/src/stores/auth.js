import { defineStore } from 'pinia'
import { api } from 'boot/axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('mobile_auth_token') || null,
    loading: false
  }),

  actions: {
    async login(payload) {
      this.loading = true

      try {
        const { data } = await api.post('/login', payload)

        this.token = data.token
        this.user = data.user

        localStorage.setItem('mobile_auth_token', data.token)

        return data
      } finally {
        this.loading = false
      }
    },

    async register(payload) {
      this.loading = true

      try {
        const { data } = await api.post('/register', payload)

        this.token = data.token
        this.user = data.user

        localStorage.setItem('mobile_auth_token', data.token)

        return data
      } finally {
        this.loading = false
      }
    },

    logout() {
      this.user = null
      this.token = null
      localStorage.removeItem('mobile_auth_token')
    }
  }
})