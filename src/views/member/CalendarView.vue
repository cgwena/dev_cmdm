<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCalendarStore } from '@/stores/calendarStore'
import { useBookingStore } from '@/stores/bookingStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useCardsStore } from '@/stores/cardsStore'
import BookingCalendar from '@/components/common/BookingCalendar.vue'
import BookingModal from '@/components/common/BookingModal.vue'

const router = useRouter()
const calendarStore = useCalendarStore()
const bookingStore = useBookingStore()
const settingsStore = useSettingsStore()
const cardsStore = useCardsStore()

const isBookingModalOpen = ref(false)
const selectedDate = ref('')
const errorMessage = ref('')

onMounted(async () => {
  errorMessage.value = ''
  const results = await Promise.allSettled([
    calendarStore.fetchMonth(),
    settingsStore.fetchSettings(),
    cardsStore.fetchMyCards(),
  ])

  if (results[0].status === 'rejected') {
    errorMessage.value =
      results[0].reason?.message || 'Impossible de charger le calendrier des disponibilités.'
  }
})

const selectedDayInfo = computed(() => {
  if (!selectedDate.value) return undefined
  if (calendarStore.selectedDay?.date === selectedDate.value) {
    return calendarStore.selectedDay
  }
  return calendarStore.daysByDate[selectedDate.value]
})

async function onMonthChange(monthISO) {
  errorMessage.value = ''
  try {
    await calendarStore.fetchMonth(monthISO)
  } catch (err) {
    errorMessage.value = err.message || 'Impossible de charger ce mois.'
  }
}

async function onSelectDay({ date }) {
  errorMessage.value = ''
  selectedDate.value = date
  isBookingModalOpen.value = true

  try {
    await calendarStore.fetchDayDetail(date)
  } catch (err) {
    errorMessage.value = err.message || 'Impossible de charger le détail de cette journée.'
  }
}

function closeBookingModal() {
  if (bookingStore.loading) return
  isBookingModalOpen.value = false
}

async function onConfirmBooking(bookingPayload) {
  errorMessage.value = ''

  try {
    // Réutilise le résultat si BookingModal a déjà appelé createReservation(),
    // sinon déclenche l'appel POST /api/reservations ici.
    const booking = bookingPayload?.reservations
      ? bookingPayload
      : await bookingStore.createReservation(bookingPayload)

    await Promise.allSettled([cardsStore.fetchMyCards()])

    isBookingModalOpen.value = false

    if (booking.requiresPayment) {
      router.push({ name: 'booking-summary' })
    } else {
      router.push({ name: 'booking-confirmation' })
    }
  } catch (err) {
    errorMessage.value = err.message || 'Impossible de finaliser la réservation.'
  }
}
</script>

<template>
  <div class="calendar-page">
    <div class="page-header">
      <h1 class="page-title">Réserver une journée de pêche</h1>
      <p class="page-subtitle">
        Sélectionnez une journée disponible dans le calendrier pour choisir votre carte et vos
        options.
      </p>
    </div>

    <div v-if="errorMessage" class="alert-box alert-danger" role="alert">
      {{ errorMessage }}
    </div>

    <BookingCalendar
      :days-data="calendarStore.daysByDate"
      @select-day="onSelectDay"
      @month-change="onMonthChange"
    />

    <BookingModal
      :is-open="isBookingModalOpen"
      :selected-date="selectedDate"
      :day-info="selectedDayInfo"
      @close="closeBookingModal"
      @confirm="onConfirmBooking"
    />
  </div>
</template>
