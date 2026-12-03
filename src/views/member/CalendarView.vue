<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/bookingStore'
import BookingCalendar from '@/components/common/BookingCalendar.vue'
import BookingModal from '@/components/common/BookingModal.vue'

const router = useRouter()
const bookingStore = useBookingStore()

// Données simulées complètes pour tester tous les états (novembre & décembre 2026)
const calendarDays = ref({
  // --- NOVEMBRE 2026 ---
  '2026-11-01': { status: 'open', availableSpots: 4, maxSpots: 15, label: '', registrations: [] },
  '2026-11-02': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Fermeture hebdomadaire', registrations: [] },
  '2026-11-03': { status: 'open', availableSpots: 12, maxSpots: 15, label: '', registrations: [] },
  '2026-11-04': { status: 'open', availableSpots: 10, maxSpots: 15, label: '', registrations: [] },
  '2026-11-05': { status: 'open', availableSpots: 14, maxSpots: 15, label: '', registrations: [] },
  '2026-11-06': { status: 'open', availableSpots: 8, maxSpots: 15, label: '', registrations: [] },
  '2026-11-07': { status: 'open', availableSpots: 0, maxSpots: 15, label: '', registrations: [] },
  '2026-11-08': { status: 'open', availableSpots: 2, maxSpots: 15, label: '', registrations: [] },
  '2026-11-09': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Fermeture hebdomadaire', registrations: [] },
  '2026-11-10': { status: 'open', availableSpots: 11, maxSpots: 15, label: '', registrations: [] },
  '2026-11-11': { status: 'special', availableSpots: 3, maxSpots: 12, label: 'Journée 11 novembre', registrations: [] },
  '2026-11-12': { status: 'open', availableSpots: 13, maxSpots: 15, label: '', registrations: [] },
  '2026-11-13': { status: 'open', availableSpots: 9, maxSpots: 15, label: '', registrations: [] },
  '2026-11-14': { status: 'open', availableSpots: 1, maxSpots: 15, label: '', registrations: [] },
  '2026-11-15': { status: 'open', availableSpots: 0, maxSpots: 15, label: '', registrations: [] },
  '2026-11-16': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Fermeture hebdomadaire', registrations: [] },
  '2026-11-17': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-11-18': { status: 'open', availableSpots: 11, maxSpots: 15, label: '', registrations: [] },
  '2026-11-19': { status: 'open', availableSpots: 12, maxSpots: 15, label: '', registrations: [] },
  '2026-11-20': { status: 'open', availableSpots: 7, maxSpots: 15, label: '', registrations: [] },
  '2026-11-21': { status: 'open', availableSpots: 0, maxSpots: 15, label: '', registrations: [] },
  '2026-11-22': { status: 'open', availableSpots: 5, maxSpots: 15, label: '', registrations: [] },
  '2026-11-23': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Fermeture hebdomadaire', registrations: [] },
  '2026-11-24': { status: 'open', availableSpots: 10, maxSpots: 15, label: '', registrations: [] },
  '2026-11-25': { status: 'open', availableSpots: 8, maxSpots: 15, label: '', registrations: [] },
  '2026-11-26': { status: 'open', availableSpots: 11, maxSpots: 15, label: '', registrations: [] },
  '2026-11-27': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-11-28': {
    status: 'open',
    availableSpots: 10,
    maxSpots: 15,
    label: '',
    registrations: [
      { id: 1, name: 'Jean Dupont', type: 'subscription', boat: 'Bateau n°3' },
      { id: 2, name: 'Alain Mercier', type: 'subscription', boat: null },
      { id: 3, name: 'Paul Lambert', type: 'daily', boat: null },
      { id: 4, name: 'Michel Rivière', type: 'daily', boat: 'Bateau n°1' },
      { id: 5, name: 'Thomas Garnier', type: 'subscription', boat: null },
    ],
  },
  '2026-11-29': {
    status: 'special',
    availableSpots: 10,
    maxSpots: 12,
    label: 'Concours amical',
    registrations: [
      { id: 6, name: 'Luc Bernard', type: 'daily', boat: 'Bateau n°2' },
      { id: 7, name: 'Marc Moreau', type: 'daily', boat: null },
    ],
  },
  '2026-11-30': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Fermeture hebdomadaire', registrations: [] },

  // --- DÉCEMBRE 2026 ---
  '2026-12-01': { status: 'open', availableSpots: 14, maxSpots: 15, label: '', registrations: [] },
  '2026-12-02': { status: 'open', availableSpots: 12, maxSpots: 15, label: '', registrations: [] },
  '2026-12-03': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-04': {
    status: 'open',
    availableSpots: 10,
    maxSpots: 15,
    label: '',
    registrations: [
      { id: 8, name: 'Jean Dupont', type: 'subscription', boat: 'Bateau n°3' },
      { id: 9, name: 'Alain Mercier', type: 'subscription', boat: null },
      { id: 10, name: 'Paul Lambert', type: 'daily', boat: null },
      { id: 11, name: 'Michel Rivière', type: 'daily', boat: 'Bateau n°1' },
      { id: 12, name: 'Thomas Garnier', type: 'subscription', boat: null },
    ],
  },
  '2026-12-05': { status: 'open', availableSpots: 6, maxSpots: 15, label: '', registrations: [] },
  '2026-12-06': { status: 'open', availableSpots: 0, maxSpots: 15, label: '', registrations: [] },
  '2026-12-07': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Fermeture hebdomadaire', registrations: [] },
  '2026-12-08': { status: 'open', availableSpots: 13, maxSpots: 15, label: '', registrations: [] },
  '2026-12-09': { status: 'open', availableSpots: 11, maxSpots: 15, label: '', registrations: [] },
  '2026-12-10': { status: 'open', availableSpots: 14, maxSpots: 15, label: '', registrations: [] },
  '2026-12-11': { status: 'open', availableSpots: 9, maxSpots: 15, label: '', registrations: [] },
  '2026-12-12': { status: 'special', availableSpots: 5, maxSpots: 12, label: 'Journée club', registrations: [] },
  '2026-12-13': { status: 'open', availableSpots: 4, maxSpots: 15, label: '', registrations: [] },
  '2026-12-14': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Fermeture hebdomadaire', registrations: [] },
  '2026-12-15': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-16': { status: 'open', availableSpots: 12, maxSpots: 15, label: '', registrations: [] },
  '2026-12-17': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-18': { status: 'open', availableSpots: 11, maxSpots: 15, label: '', registrations: [] },
  '2026-12-19': { status: 'open', availableSpots: 2, maxSpots: 15, label: '', registrations: [] },
  '2026-12-20': { status: 'open', availableSpots: 0, maxSpots: 15, label: '', registrations: [] },
  '2026-12-21': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Fermeture hebdomadaire', registrations: [] },
  '2026-12-22': { status: 'open', availableSpots: 13, maxSpots: 15, label: '', registrations: [] },
  '2026-12-23': { status: 'open', availableSpots: 10, maxSpots: 15, label: '', registrations: [] },
  '2026-12-24': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Fermeture fêtes', registrations: [] },
  '2026-12-25': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Noël', registrations: [] },
  '2026-12-26': { status: 'open', availableSpots: 8, maxSpots: 15, label: '', registrations: [] },
  '2026-12-27': { status: 'open', availableSpots: 7, maxSpots: 15, label: '', registrations: [] },
  '2026-12-28': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Fermeture hebdomadaire', registrations: [] },
  '2026-12-29': { status: 'open', availableSpots: 14, maxSpots: 15, label: '', registrations: [] },
  '2026-12-30': { status: 'open', availableSpots: 12, maxSpots: 15, label: '', registrations: [] },
  '2026-12-31': { status: 'special', availableSpots: 6, maxSpots: 12, label: 'Dernière sortie 2026', registrations: [] },
})

const isBookingModalOpen = ref(false)
const selectedDate = ref('')
const confirmationMessage = ref('')

const selectedDayInfo = computed(() => {
  if (!selectedDate.value) return undefined
  return calendarDays.value[selectedDate.value]
})

function onSelectDay({ date }) {
  confirmationMessage.value = ''
  selectedDate.value = date
  isBookingModalOpen.value = true
}

function closeBookingModal() {
  isBookingModalOpen.value = false
}

function onConfirmBooking(bookingPayload) {
  const day = calendarDays.value[bookingPayload.date]
  if (day) {
    if (!day.registrations) {
      day.registrations = []
    }
    day.registrations.push(...bookingPayload.entries)
    day.availableSpots = Math.max(0, day.availableSpots - bookingPayload.entries.length)
  }

  bookingStore.setBooking(bookingPayload)
  isBookingModalOpen.value = false

  if (bookingPayload.requiresPayment) {
    router.push({ name: 'booking-summary' })
  } else {
    router.push({ name: 'booking-confirmation' })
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

    <div v-if="confirmationMessage" class="alert-box alert-success" role="status">
      {{ confirmationMessage }}
    </div>

    <BookingCalendar :days-data="calendarDays" @select-day="onSelectDay" />

    <BookingModal
      :is-open="isBookingModalOpen"
      :selected-date="selectedDate"
      :day-info="selectedDayInfo"
      @close="closeBookingModal"
      @confirm="onConfirmBooking"
    />
  </div>
</template>
