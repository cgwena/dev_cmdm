import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/services/api'

function getCurrentMonthISO() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export const useCalendarStore = defineStore('calendar', () => {
  const currentMonth = ref(getCurrentMonthISO())
  const days = ref([])
  const selectedDay = ref(null)
  const loading = ref(false)
  const error = ref(null)

  const daysByDate = computed(() => Object.fromEntries(days.value.map((d) => [d.date, d])))

  async function fetchMonth(month = currentMonth.value) {
    loading.value = true
    error.value = null
    try {
      const data = await api.get('/calendar', { params: { month } })
      currentMonth.value = data.month
      days.value = data.days
      return data.days
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchDayDetail(date) {
    loading.value = true
    error.value = null
    try {
      const data = await api.get(`/calendar/${date}`)
      selectedDay.value = data
      return data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function saveCalendarConfig(payload) {
    loading.value = true
    error.value = null
    try {
      const result = await api.put('/calendar', payload)
      await fetchMonth(currentMonth.value)
      return result
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    currentMonth,
    days,
    daysByDate,
    selectedDay,
    loading,
    error,
    fetchMonth,
    fetchDayDetail,
    saveCalendarConfig,
  }
})
