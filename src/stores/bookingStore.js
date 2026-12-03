import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useBookingStore = defineStore('booking', () => {
  const currentBooking = ref(null)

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
  }

  return {
    currentBooking,
    setBooking,
    markAsPaid,
    clearBooking,
  }
})
