<script setup>
import { ref, computed, onMounted } from 'vue'
import { useCalendarStore } from '@/stores/calendarStore'
import BookingCalendar from '@/components/common/BookingCalendar.vue'
import AdminCalendarModal from '@/components/admin/AdminCalendarModal.vue'

const calendarStore = useCalendarStore()

const isModalOpen = ref(false)
const selectedDate = ref('')
const statusMessage = ref('')
const warningMessages = ref([])
const errorMessage = ref('')

onMounted(() => {
  calendarStore.fetchMonth().catch((err) => {
    errorMessage.value = err.message || 'Impossible de charger le calendrier.'
  })
})

function normalizeDay(day) {
  if (!day) return undefined
  const registrations = day.bookings ?? day.registrations ?? []
  const maxSpots = day.maxSpots ?? day.maxCapacity ?? (day.status === 'closed' ? 0 : 15)
  const availableSpots =
    day.remainingSpots ?? day.availableSpots ?? Math.max(0, maxSpots - registrations.length)

  return {
    ...day,
    maxSpots,
    availableSpots,
    label: day.label || '',
    registrations,
  }
}

const calendarDays = computed(() => {
  const mapped = {}
  for (const [date, day] of Object.entries(calendarStore.daysByDate)) {
    mapped[date] = normalizeDay(day)
  }
  return mapped
})

const selectedDayInfo = computed(() => {
  if (!selectedDate.value) return undefined

  if (calendarStore.selectedDay?.date === selectedDate.value) {
    return normalizeDay(calendarStore.selectedDay)
  }

  return calendarDays.value[selectedDate.value]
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
  statusMessage.value = ''
  warningMessages.value = []
  errorMessage.value = ''
  selectedDate.value = date
  isModalOpen.value = true

  try {
    await calendarStore.fetchDayDetail(date)
  } catch (err) {
    // Une journée non encore configurée en base peut renvoyer 404 : on laisse la modale l'initialiser
    if (err.status !== 404) {
      errorMessage.value = err.message || 'Impossible de charger le détail de cette journée.'
    }
  }
}

function closeModal() {
  isModalOpen.value = false
}

async function onSaveSchedule(payload) {
  statusMessage.value = ''
  warningMessages.value = []
  errorMessage.value = ''

  try {
    const result = await calendarStore.saveCalendarConfig(payload)
    const updatedCount = result?.updatedCount ?? result?.datesCount ?? 1

    isModalOpen.value = false
    statusMessage.value =
      updatedCount > 1
        ? `${updatedCount} journées ont bien été mises à jour.`
        : 'La journée a bien été mise à jour.'

    if (result?.warnings?.message) {
      const formattedDates = (result.warnings.dates || [])
        .map((d) => d.split('-').reverse().join('/'))
        .join(', ')

      warningMessages.value = [
        formattedDates
          ? `${result.warnings.message} (${formattedDates})`
          : result.warnings.message,
      ]
    }
  } catch (err) {
    errorMessage.value = err.message || 'Erreur lors de la mise à jour du calendrier.'
  }
}
</script>

<template>
  <div class="admin-calendar-page">
    <div v-if="statusMessage" class="alert-box alert-success" role="status">
      {{ statusMessage }}
    </div>

    <div v-if="warningMessages.length > 0" class="alert-box alert-warning" role="alert">
      <p v-for="(warning, index) in warningMessages" :key="index">
        {{ warning }}
      </p>
    </div>

    <div v-if="errorMessage" class="alert-box alert-danger" role="alert">
      {{ errorMessage }}
    </div>

    <BookingCalendar
      :days-data="calendarDays"
      :is-admin="true"
      :disable-past="false"
      @select-day="onSelectDay"
      @month-change="onMonthChange"
    />

    <AdminCalendarModal
      :is-open="isModalOpen"
      :selected-date="selectedDate"
      :day-info="selectedDayInfo"
      :loading="calendarStore.loading"
      @close="closeModal"
      @save="onSaveSchedule"
    />
  </div>
</template>
