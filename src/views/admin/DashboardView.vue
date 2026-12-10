<script setup>
import { ref, computed, onMounted } from 'vue'
import { api } from '@/services/api'
import { useSettingsStore } from '@/stores/settingsStore'

const settingsStore = useSettingsStore()

const daysByDate = ref({})
const loading = ref(false)
const errorMessage = ref('')

function formatDateISO(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatShortLabel(date) {
  const formatted = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date)
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

function buildTargetDates() {
  const base = new Date()
  base.setHours(0, 0, 0, 0)

  const dates = []
  for (let offset = 0; offset <= 3; offset += 1) {
    const d = new Date(base)
    d.setDate(base.getDate() + offset)
    dates.push({
      iso: formatDateISO(d),
      month: formatDateISO(d).slice(0, 7),
      label: formatShortLabel(d),
    })
  }
  return dates
}

const targetDates = buildTargetDates()
const todayISO = targetDates[0].iso

onMounted(async () => {
  loading.value = true
  errorMessage.value = ''

  const uniqueMonths = [...new Set(targetDates.map((d) => d.month))]

  const results = await Promise.allSettled([
    ...uniqueMonths.map((month) => api.get('/calendar', { params: { month } })),
    settingsStore.fetchSettings(),
    settingsStore.fetchBoats(),
  ])

  const mergedDays = {}
  let calendarFailed = false

  for (let i = 0; i < uniqueMonths.length; i += 1) {
    const res = results[i]
    if (res.status === 'fulfilled' && Array.isArray(res.value?.days)) {
      for (const day of res.value.days) {
        mergedDays[day.date] = day
      }
    } else {
      calendarFailed = true
    }
  }

  daysByDate.value = mergedDays

  if (calendarFailed) {
    errorMessage.value = 'Impossible de charger toutes les données du tableau de bord.'
  }

  loading.value = false
})

const todayData = computed(() => daysByDate.value[todayISO] || null)

const todayStats = computed(() => {
  const bookings = todayData.value?.bookings || []
  const registeredCount = todayData.value?.bookedCount ?? bookings.length
  const maxSpots =
    todayData.value?.status === 'closed'
      ? 0
      : (todayData.value?.maxSpots ?? settingsStore.rules.maxCapacity)
  const boatsUsed = bookings.filter((b) => Boolean(b.boatId || b.boatLabel)).length
  const totalBoats = settingsStore.availableBoats.length

  return {
    registeredCount,
    maxSpots,
    boatsUsed,
    totalBoats,
    isClosed: todayData.value?.status === 'closed',
  }
})

const occupancyPercent = computed(() => {
  if (!todayStats.value.maxSpots) return 0
  return Math.min(
    100,
    Math.round((todayStats.value.registeredCount / todayStats.value.maxSpots) * 100),
  )
})

const nextThreeDays = computed(() =>
  targetDates.slice(1).map(({ iso, label }) => {
    const day = daysByDate.value[iso]
    return {
      date: iso,
      label,
      status: day?.status || 'unconfigured',
      registrations: day?.bookings || [],
    }
  }),
)

function getRegistrationClass(reg) {
  if (reg.boatLabel) return 'reg-boat'
  if (reg.passType && reg.passType !== 'daily') return 'reg-subscription'
  return 'reg-daily'
}
</script>

<template>
  <div class="admin-dashboard">
    <div v-if="errorMessage" class="alert-box alert-danger" role="alert">
      {{ errorMessage }}
    </div>

    <!-- Ligne du haut : 2 blocs d'indicateurs -->
    <div class="admin-kpi-grid">
      <section class="admin-box kpi-card">
        <h2 class="kpi-title">Aujourd'hui</h2>
        <p class="kpi-subtitle">
          <template v-if="todayStats.isClosed">Réservoir fermé</template>
          <template v-else>
            {{ todayStats.registeredCount }}
            {{ todayStats.registeredCount > 1 ? 'pêcheurs inscrits' : 'pêcheur inscrit' }}
          </template>
        </p>

        <div
          class="kpi-progress-track"
          role="progressbar"
          :aria-valuenow="todayStats.registeredCount"
          aria-valuemin="0"
          :aria-valuemax="todayStats.maxSpots"
          :title="`${todayStats.registeredCount} / ${todayStats.maxSpots} places occupées`"
        >
          <div class="kpi-progress-fill" :style="{ width: `${occupancyPercent}%` }" />
        </div>
      </section>

      <section class="admin-box kpi-card kpi-card-centered">
        <p class="kpi-highlight">
          {{ todayStats.boatsUsed }}
          {{ todayStats.boatsUsed > 1 ? 'bateaux utilisés' : 'bateau utilisé' }}
          <span v-if="todayStats.totalBoats > 0"> / {{ todayStats.totalBoats }}</span>
        </p>
      </section>
    </div>

    <!-- Bloc du bas : aperçu des 3 prochains jours -->
    <section class="admin-box admin-upcoming-section">
      <h2 class="admin-section-heading">3 prochains jours</h2>

      <div class="upcoming-days-grid">
        <article
          v-for="day in nextThreeDays"
          :key="day.date"
          :class="['upcoming-day-card', `status-${day.status}`]"
        >
          <span class="upcoming-day-date">{{ day.label }}</span>

          <div v-if="day.status === 'closed'" class="upcoming-day-closed">
            Fermé
          </div>

          <ul v-else-if="day.registrations.length > 0" class="upcoming-registrations-list">
            <li
              v-for="(reg, index) in day.registrations"
              :key="reg.id || index"
              :class="['registered-item', getRegistrationClass(reg)]"
              :title="reg.boatLabel ? `${reg.displayName} - ${reg.boatLabel}` : reg.displayName"
            >
              {{ index + 1 }} - {{ reg.displayName }}
            </li>
          </ul>

          <div v-else class="upcoming-day-empty">
            {{ day.status === 'unconfigured' ? 'Non configuré' : 'Aucun inscrit' }}
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
