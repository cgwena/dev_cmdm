import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/services/api'
import { useCalendarStore } from './calendarStore'

export const useBookingStore = defineStore('booking', () => {
  const currentBooking = ref(null)
  const myReservations = ref({ upcoming: [], past: [], all: [] })
  const loading = ref(false)
  const error = ref(null)

  const requiresPayment = computed(() => Boolean(currentBooking.value?.requiresPayment))

  // --- Méthodes existantes conservées pour compatibilité avec tes vues ---
  function setBooking(bookingData) {
    currentBooking.value = {
      ...bookingData,
      isPaid: !bookingData.requiresPayment,
    }
  }

  function markAsPaid() {
    if (currentBooking.value) {
      currentBooking.value.isPaid = true
    }
  }

  function clearBooking() {
    currentBooking.value = null
    myReservations.value = { upcoming: [], past: [], all: [] }
    error.value = null
  }

  // --- Nouvelles actions branchées sur le backend Express ---
  async function checkCardNumber(cardNumber) {
    error.value = null
    try {
      return await api.get(`/cards/check/${encodeURIComponent(cardNumber.trim())}`)
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function fetchMyReservations() {
    loading.value = true
    error.value = null
    try {
      const data = await api.get('/reservations/me')
      myReservations.value = data
      return data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function createReservation(payload) {
    loading.value = true
    error.value = null
    try {
      const result = await api.post('/reservations', payload)
      const needsPayment = Boolean(result.order && result.order.totalAmount > 0)

      setBooking({
        bookingDate: payload.bookingDate,
        reservations: result.reservations,
        order: result.order,
        totalAmount: result.order?.totalAmount ?? 0,
        requiresPayment: needsPayment,
      })

      // Resynchronise le calendrier sans bloquer la redirection si besoin
      const calendarStore = useCalendarStore()
      const syncTasks = [calendarStore.fetchMonth(payload.bookingDate.slice(0, 7))]
      if (calendarStore.selectedDay?.date === payload.bookingDate) {
        syncTasks.push(calendarStore.fetchDayDetail(payload.bookingDate))
      }
      await Promise.allSettled(syncTasks)

      return currentBooking.value
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function cancelReservation(reservationId) {
    loading.value = true
    error.value = null
    try {
      const result = await api.patch(`/reservations/${reservationId}/cancel`)
      const calendarStore = useCalendarStore()
      await Promise.allSettled([
        fetchMyReservations(),
        calendarStore.fetchMonth(calendarStore.currentMonth),
      ])
      return result
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    currentBooking,
    myReservations,
    loading,
    error,
    requiresPayment,
    setBooking,
    markAsPaid,
    clearBooking,
    checkCardNumber,
    fetchMyReservations,
    createReservation,
    cancelReservation,
  }
})
