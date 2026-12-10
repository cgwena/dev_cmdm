import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/services/api'

export const useSettingsStore = defineStore('settings', () => {
  const prices = ref({
    cardWithoutBoat: 18,
    cardWithBoat: 23,
    pack10: 150,
    pack25: 340,
  })

  const rules = ref({
    maxCapacity: 15,
    maxSimultaneousBookings: 2,
  })

  const boats = ref([])
  const loading = ref(false)
  const error = ref(null)

  const boatSupplement = computed(() =>
    Math.max(0, prices.value.cardWithBoat - prices.value.cardWithoutBoat),
  )

  const availableBoats = computed(() => boats.value.filter((b) => b.isAvailable))

  async function fetchSettings() {
    loading.value = true
    error.value = null
    try {
      const data = await api.get('/settings')
      prices.value = data.prices
      rules.value = data.rules
      return data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateSettings(payload) {
    loading.value = true
    error.value = null
    try {
      const data = await api.patch('/settings', payload)
      prices.value = data.prices
      rules.value = data.rules
      return data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchBoats(onlyAvailable = false) {
    loading.value = true
    error.value = null
    try {
      const data = await api.get('/boats', {
        params: onlyAvailable ? { available: true } : undefined,
      })
      boats.value = data
      return data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function createBoat(payload) {
    error.value = null
    try {
      const created = await api.post('/boats', payload)
      boats.value.push(created)
      boats.value.sort((a, b) => a.boatNumber - b.boatNumber)
      return created
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function updateBoat(boatId, payload) {
    error.value = null
    try {
      const updated = await api.patch(`/boats/${boatId}`, payload)
      const index = boats.value.findIndex((b) => b._id === boatId)
      if (index !== -1) {
        boats.value[index] = updated
      }
      boats.value.sort((a, b) => a.boatNumber - b.boatNumber)
      return updated
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function deleteBoat(boatId) {
    error.value = null
    try {
      await api.delete(`/boats/${boatId}`)
      boats.value = boats.value.filter((b) => b._id !== boatId)
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  return {
    prices,
    rules,
    boats,
    loading,
    error,
    boatSupplement,
    availableBoats,
    fetchSettings,
    updateSettings,
    fetchBoats,
    createBoat,
    updateBoat,
    deleteBoat,
  }
})
