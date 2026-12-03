import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useSettingsStore = defineStore('settings', () => {
  const boats = ref([
    { id: 1, number: 1, model: 'A', available: true },
    { id: 2, number: 2, model: 'A', available: true },
    { id: 3, number: 3, model: 'B', available: true },
    { id: 4, number: 4, model: 'B', available: false },
    { id: 5, number: 5, model: 'B', available: true },
  ])

  const generalSettings = ref({
    cardWithoutBoatPrice: 18,
    cardWithBoatPrice: 23,
    packPrice: '',
    maxCapacity: 15,
    maxSimultaneousBookings: 2,
  })

  const availableBoats = computed(() => boats.value.filter((boat) => boat.available))

  function addBoat({ number, model }) {
    const nextId = boats.value.length > 0 ? Math.max(...boats.value.map((b) => b.id)) + 1 : 1
    boats.value.push({
      id: nextId,
      number: Number(number),
      model: model.trim(),
      available: true,
    })
    boats.value.sort((a, b) => a.number - b.number)
  }

  function updateBoat(id, { number, model }) {
    const boat = boats.value.find((b) => b.id === id)
    if (!boat) return
    boat.number = Number(number)
    boat.model = model.trim()
    boats.value.sort((a, b) => a.number - b.number)
  }

  function toggleBoatAvailability(id) {
    const boat = boats.value.find((b) => b.id === id)
    if (!boat) return
    boat.available = !boat.available
  }

  function deleteBoat(id) {
    boats.value = boats.value.filter((b) => b.id !== id)
  }

  function updateGeneralSettings(updated) {
    generalSettings.value = {
      ...generalSettings.value,
      ...updated,
    }
  }

  return {
    boats,
    generalSettings,
    availableBoats,
    addBoat,
    updateBoat,
    toggleBoatAvailability,
    deleteBoat,
    updateGeneralSettings,
  }
})
