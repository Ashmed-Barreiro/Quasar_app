import { defineStore } from 'pinia'
import { api } from 'boot/axios'

export const useTasksStore = defineStore('tasks', {
  state: () => ({
    items: [],
    loading: false
  }),

  actions: {
    async fetchTasks() {
      this.loading = true
      try {
        const { data } = await api.get('/tasks')
        this.items = data
        return data
      } finally {
        this.loading = false
      }
    },

    async createTask(payload) {
      const { data } = await api.post('/tasks', payload)
      this.items = [data, ...this.items]
      return data
    },

    async updateTask(id, payload) {
      const { data } = await api.put(`/tasks/${id}`, payload)
      this.items = this.items.map((task) => task.id === id ? data : task)
      return data
    },

    async deleteTask(id) {
      await api.delete(`/tasks/${id}`)
      this.items = this.items.filter((task) => task.id !== id)
    }
  }
})
