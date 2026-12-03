<script setup>
import { ref, computed } from 'vue'

// Données simulées avant branchement sur l'API / store Pinia
const todayStats = ref({
  registeredCount: 3,
  maxSpots: 15,
  boatsUsed: 2,
  totalBoats: 5,
})

const nextThreeDays = ref([
  {
    date: '2026-11-28',
    label: 'Sam. 28 nov.',
    status: 'closed',
    registrations: [],
  },
  {
    date: '2026-11-29',
    label: 'Dim. 29 nov.',
    status: 'open',
    registrations: [
      { id: 1, name: 'Alain Mercier', type: 'subscription', boat: null },
      { id: 2, name: 'Jean Dupont', type: 'subscription', boat: 'Bateau n°3' },
      { id: 3, name: 'Paul Lambert', type: 'subscription', boat: null },
    ],
  },
  {
    date: '2026-11-30',
    label: 'Lun. 30 nov.',
    status: 'open',
    registrations: [
      { id: 4, name: 'Michel Rivière', type: 'daily', boat: 'Bateau n°1' },
      { id: 5, name: 'Thomas Garnier', type: 'subscription', boat: null },
    ],
  },
])

const occupancyPercent = computed(() => {
  if (!todayStats.value.maxSpots) return 0
  return Math.min(
    100,
    Math.round((todayStats.value.registeredCount / todayStats.value.maxSpots) * 100),
  )
})

function getRegistrationClass(reg) {
  if (reg.boat) return 'reg-boat'
  if (reg.type === 'subscription') return 'reg-subscription'
  return 'reg-daily'
}
</script>

<template>
  <div class="admin-dashboard">
    <!-- Ligne du haut : 2 blocs d'indicateurs -->
    <div class="admin-kpi-grid">
      <section class="admin-box kpi-card">
        <h2 class="kpi-title">Aujourd'hui</h2>
        <p class="kpi-subtitle">
          {{ todayStats.registeredCount }}
          {{ todayStats.registeredCount > 1 ? 'pêcheurs inscrits' : 'pêcheur inscrit' }}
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
              :key="reg.id"
              :class="['registered-item', getRegistrationClass(reg)]"
              :title="reg.boat ? `${reg.name} - ${reg.boat}` : reg.name"
            >
              {{ index + 1 }} - {{ reg.name }}
            </li>
          </ul>

          <div v-else class="upcoming-day-empty">
            Aucun inscrit
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
