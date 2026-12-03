<script setup>
import { ref, computed } from 'vue'
import BookingCalendar from '@/components/common/BookingCalendar.vue'
import AdminCalendarModal from '@/components/admin/AdminCalendarModal.vue'

// Données simulées avant branchement API / store partagé
const calendarDays = ref({
  // --- NOVEMBRE 2026 ---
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
  '2026-11-30': { status: 'closed', availableSpots: 0, maxSpots: 0, label: '', registrations: [] },

  // --- DÉCEMBRE 2026 ---
  '2026-12-01': { status: 'closed', availableSpots: 0, maxSpots: 0, label: '', registrations: [] },
  '2026-12-02': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-03': { status: 'closed', availableSpots: 0, maxSpots: 0, label: '', registrations: [] },
  '2026-12-04': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-05': {
    status: 'open',
    availableSpots: 5,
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
  '2026-12-06': {
    status: 'open',
    availableSpots: 13,
    maxSpots: 15,
    label: '',
    registrations: [
      { id: 13, name: 'Luc Bernard', type: 'daily', boat: 'Bateau n°2' },
      { id: 14, name: 'Marc Moreau', type: 'daily', boat: null },
    ],
  },
  '2026-12-07': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-08': { status: 'closed', availableSpots: 0, maxSpots: 0, label: '', registrations: [] },
  '2026-12-09': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-10': { status: 'closed', availableSpots: 0, maxSpots: 0, label: '', registrations: [] },
  '2026-12-11': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-12': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-13': { status: 'special', availableSpots: 12, maxSpots: 12, label: 'Journée club', registrations: [] },
  '2026-12-14': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-15': { status: 'closed', availableSpots: 0, maxSpots: 0, label: '', registrations: [] },
  '2026-12-16': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-17': { status: 'closed', availableSpots: 0, maxSpots: 0, label: '', registrations: [] },
  '2026-12-18': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-19': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-20': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-21': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-22': { status: 'closed', availableSpots: 0, maxSpots: 0, label: '', registrations: [] },
  '2026-12-23': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-24': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Fêtes', registrations: [] },
  '2026-12-25': { status: 'closed', availableSpots: 0, maxSpots: 0, label: 'Noël', registrations: [] },
  '2026-12-26': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-27': { status: 'special', availableSpots: 12, maxSpots: 12, label: 'Sortie fin d\'année', registrations: [] },
  '2026-12-28': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-29': { status: 'closed', availableSpots: 0, maxSpots: 0, label: '', registrations: [] },
  '2026-12-30': { status: 'open', availableSpots: 15, maxSpots: 15, label: '', registrations: [] },
  '2026-12-31': { status: 'closed', availableSpots: 0, maxSpots: 0, label: '', registrations: [] },
})

const isModalOpen = ref(false)
const selectedDate = ref('')
const statusMessage = ref('')

const selectedDayInfo = computed(() => {
  if (!selectedDate.value) return undefined
  return calendarDays.value[selectedDate.value]
})

function formatDateISO(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function applyDayConfig(dateISO, status, label) {
  const existing = calendarDays.value[dateISO] || {}
  const registrations = existing.registrations || []
  const maxSpots = status === 'closed' ? 0 : status === 'special' ? 12 : 15
  const availableSpots = status === 'closed' ? 0 : Math.max(0, maxSpots - registrations.length)

  calendarDays.value[dateISO] = {
    status,
    maxSpots,
    availableSpots,
    label,
    registrations,
  }
}

function onSelectDay({ date }) {
  statusMessage.value = ''
  selectedDate.value = date
  isModalOpen.value = true
}

function closeModal() {
  isModalOpen.value = false
}

function onSaveSchedule(payload) {
  let updatedCount = 0

  if (payload.recurrence === 'once') {
    applyDayConfig(payload.startDate, payload.status, payload.label)
    updatedCount = 1
  } else {
    const [sy, sm, sd] = payload.startDate.split('-').map(Number)
    const [ey, em, ed] = payload.endDate.split('-').map(Number)
    const cursor = new Date(sy, sm - 1, sd)
    const end = new Date(ey, em - 1, ed)

    while (cursor <= end) {
      const iso = formatDateISO(cursor)
      const isMatchingDay = payload.weekdays.includes(cursor.getDay())
      const isException = payload.exceptionDates.includes(iso)

      if (isMatchingDay && !isException) {
        applyDayConfig(iso, payload.status, payload.label)
        updatedCount += 1
      }

      cursor.setDate(cursor.getDate() + 1)
    }
  }

  isModalOpen.value = false
  statusMessage.value =
    updatedCount > 1
      ? `${updatedCount} journées ont bien été mises à jour.`
      : 'La journée a bien été mise à jour.'
}
</script>

<template>
  <div class="admin-calendar-page">
    <div v-if="statusMessage" class="alert-box alert-success" role="status">
      {{ statusMessage }}
    </div>

    <BookingCalendar
      :days-data="calendarDays"
      :is-admin="true"
      :disable-past="false"
      @select-day="onSelectDay"
    />

    <AdminCalendarModal
      :is-open="isModalOpen"
      :selected-date="selectedDate"
      :day-info="selectedDayInfo"
      @close="closeModal"
      @save="onSaveSchedule"
    />
  </div>
</template>
