<script setup>
import { ref, computed } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  /* Format attendu par date ISO (renvoyé par GET /api/calendar) :
     '2026-12-05': {
       status: 'open', // 'open' | 'closed' | 'special'
       remainingSpots: 12,
       maxSpots: 15,
       bookedCount: 3,
       label: '',
       bookings: [
         { id: '...', displayName: 'Jean Dupont', passType: 'member_card', boatLabel: 'Bateau n°3' }
       ]
     }
  */
  daysData: {
    type: Object,
    default: () => ({}),
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
  disablePast: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['select-day', 'month-change'])

const today = new Date()
const todayISO = formatDateISO(today.getFullYear(), today.getMonth(), today.getDate())

const currentYear = ref(today.getFullYear())
const currentMonth = ref(today.getMonth())

const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

function formatDateISO(year, monthIndex, day) {
  const m = String(monthIndex + 1).padStart(2, '0')
  const d = String(day).padStart(2, '0')
  return `${year}-${m}-${d}`
}

function getCurrentMonthISO() {
  return `${currentYear.value}-${String(currentMonth.value + 1).padStart(2, '0')}`
}

const monthTitle = computed(() => {
  const date = new Date(currentYear.value, currentMonth.value, 1)
  const formatted = new Intl.DateTimeFormat('fr-FR', {
    month: 'long',
    year: 'numeric',
  }).format(date)
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
})

const calendarCells = computed(() => {
  const year = currentYear.value
  const month = currentMonth.value

  const firstDayOfWeek = new Date(year, month, 1).getDay()
  const leadingEmptyDays = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells = []

  for (let i = 0; i < leadingEmptyDays; i++) {
    cells.push({ key: `empty-${i}`, isEmpty: true })
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateISO = formatDateISO(year, month, day)
    const rawInfo = props.daysData[dateISO] || {}
    const info = {
      status: rawInfo.status || 'unconfigured',
      availableSpots: rawInfo.remainingSpots ?? rawInfo.availableSpots ?? 0,
      maxSpots: rawInfo.maxSpots ?? 0,
      label: rawInfo.label || '',
      registrations: rawInfo.bookings || rawInfo.registrations || [],
    }

    const colIndex = (leadingEmptyDays + day - 1) % 7
    const popupAlign = colIndex <= 1 ? 'align-left' : colIndex >= 5 ? 'align-right' : 'align-center'

    const isPast = dateISO < todayISO
    const isToday = dateISO === todayISO
    const isOpenDay = info.status === 'open' || info.status === 'special'
    const isBookable = isOpenDay && info.availableSpots > 0 && (!props.disablePast || !isPast)

    cells.push({
      key: dateISO,
      isEmpty: false,
      dayNumber: day,
      dateISO,
      info,
      popupAlign,
      isPast,
      isToday,
      isOpenDay,
      isBookable,
    })
  }

  return cells
})

function previousMonth() {
  if (currentMonth.value === 0) {
    currentMonth.value = 11
    currentYear.value -= 1
  } else {
    currentMonth.value -= 1
  }
  emit('month-change', getCurrentMonthISO())
}

function nextMonth() {
  if (currentMonth.value === 11) {
    currentMonth.value = 0
    currentYear.value += 1
  } else {
    currentMonth.value += 1
  }
  emit('month-change', getCurrentMonthISO())
}

function getRegistrationClass(reg) {
  const boat = reg.boatLabel || reg.boat
  const passType = reg.passType || reg.type

  if (boat) return 'reg-boat'
  if (passType && passType !== 'daily') return 'reg-subscription'
  return 'reg-daily'
}

function formatRegistrationLabel(reg, index) {
  const name = reg.displayName || reg.name || 'Pêcheur'
  const boat = reg.boatLabel || reg.boat
  const base = `${index + 1} - ${name}`
  return boat ? `${base} - ${boat}` : base
}

function handleReserve(cell) {
  if (!cell.isBookable && !props.isAdmin) return
  emit('select-day', {
    date: cell.dateISO,
    info: cell.info,
  })
}

function handleAdminCellClick(cell) {
  if (!props.isAdmin) return
  emit('select-day', {
    date: cell.dateISO,
    info: cell.info,
  })
}
</script>

<template>
  <div class="calendar-wrapper card">
    <!-- En-tête navigation mois -->
    <div class="calendar-header">
      <button
        type="button"
        class="btn btn-secondary calendar-nav-btn"
        aria-label="Mois précédent"
        @click="previousMonth"
      >
        <ChevronLeft :size="20" />
      </button>

      <h2 class="calendar-title">{{ monthTitle }}</h2>

      <button
        type="button"
        class="btn btn-secondary calendar-nav-btn"
        aria-label="Mois suivant"
        @click="nextMonth"
      >
        <ChevronRight :size="20" />
      </button>
    </div>

    <!-- Jours de la semaine -->
    <div class="calendar-weekdays">
      <div v-for="day in weekDays" :key="day" class="calendar-weekday">
        {{ day }}
      </div>
    </div>

    <!-- Grille des jours -->
    <div class="calendar-grid">
      <template v-for="cell in calendarCells" :key="cell.key">
        <div v-if="cell.isEmpty" class="calendar-cell is-empty" />

        <div
          v-else
          :class="[
            'calendar-cell',
            `status-${cell.info.status}`,
            {
              'is-past': cell.isPast && disablePast,
              'is-today': cell.isToday,
              'is-admin-clickable': isAdmin,
            },
          ]"
          @click="handleAdminCellClick(cell)"
        >
          <!-- Numéro du jour (+ message éventuel) -->
          <div class="calendar-cell-top">
            <span class="calendar-day-number">{{ cell.dayNumber }}</span>
            <span
              v-if="cell.info.label && (cell.isOpenDay || isAdmin)"
              class="calendar-day-label"
              :title="cell.info.label"
            >
              {{ cell.info.label }}
            </span>
          </div>

          <!-- Badges : places libres (membre uniquement) + inscrits avec popup -->
          <div
            v-if="cell.isOpenDay || (isAdmin && cell.info.registrations.length > 0)"
            class="calendar-cell-badges"
          >
            <span
              v-if="!isAdmin && cell.isOpenDay"
              :class="['calendar-pill', cell.info.availableSpots > 0 ? 'pill-spots' : 'pill-full']"
            >
              {{
                cell.info.availableSpots > 0
                  ? `${cell.info.availableSpots} ${cell.info.availableSpots > 1 ? 'places libres' : 'place libre'}`
                  : 'Complet'
              }}
            </span>

            <div
              v-if="cell.info.registrations.length > 0"
              class="registered-trigger"
              tabindex="0"
              @click.stop
            >
              <span class="calendar-pill pill-registered">
                {{ cell.info.registrations.length }}
                {{ cell.info.registrations.length > 1 ? 'inscrits' : 'inscrit' }}
              </span>

              <div :class="['registered-popup', cell.popupAlign]" role="tooltip">
                <ul class="registered-list">
                  <li
                    v-for="(reg, idx) in cell.info.registrations"
                    :key="reg.id || idx"
                    :class="['registered-item', getRegistrationClass(reg)]"
                  >
                    {{ formatRegistrationLabel(reg, idx) }}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- Mode membre : bouton Réserver ou libellé Fermé -->
          <template v-if="!isAdmin">
            <button
              v-if="cell.isOpenDay && cell.isBookable"
              type="button"
              class="calendar-reserve-btn"
              @click.stop="handleReserve(cell)"
            >
              Réserver
            </button>
            <span v-else-if="cell.info.status === 'closed'" class="calendar-day-meta">
              Fermé
            </span>
            <span v-else-if="!cell.isOpenDay" class="calendar-day-meta">-</span>
          </template>

          <!-- Mode admin : bouton Modifier sur chaque jour -->
          <button
            v-else
            type="button"
            class="calendar-reserve-btn"
            @click.stop="handleAdminCellClick(cell)"
          >
            Modifier
          </button>
        </div>
      </template>
    </div>

    <!-- Légende calendrier + statuts du popup -->
    <div class="calendar-legend">
      <div class="legend-group">
        <div class="legend-item">
          <span class="legend-swatch status-open" />
          <span>Ouvert</span>
        </div>
        <div class="legend-item">
          <span class="legend-swatch status-special" />
          <span>Journée spéciale</span>
        </div>
        <div class="legend-item">
          <span class="legend-swatch status-closed" />
          <span>Fermé</span>
        </div>
      </div>

      <div class="legend-group">
        <div class="legend-item">
          <span class="legend-swatch swatch-boat" />
          <span>Avec bateau</span>
        </div>
        <div class="legend-item">
          <span class="legend-swatch swatch-subscription" />
          <span>Lot de cartes</span>
        </div>
        <div class="legend-item">
          <span class="legend-swatch swatch-daily" />
          <span>Carte journalière</span>
        </div>
      </div>
    </div>
  </div>
</template>
