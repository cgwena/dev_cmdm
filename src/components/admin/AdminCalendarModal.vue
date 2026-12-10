<script setup>
import { ref, computed, watch } from 'vue'
import { Plus, X } from 'lucide-vue-next'
import BaseModal from '@/components/common/BaseModal.vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  selectedDate: {
    type: String,
    default: '',
  },
  dayInfo: {
    type: Object,
    default: () => ({
      status: 'open',
      label: '',
      registrations: [],
    }),
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close', 'save'])

const weekDayOptions = [
  { value: 1, label: 'Lundi' },
  { value: 2, label: 'Mardi' },
  { value: 3, label: 'Mercredi' },
  { value: 4, label: 'Jeudi' },
  { value: 5, label: 'Vendredi' },
  { value: 6, label: 'Samedi' },
  { value: 0, label: 'Dimanche' },
]

const status = ref('open') // 'open' | 'closed' | 'special'
const message = ref('')
const recurrence = ref('once') // 'once' | 'weekly'
const selectedWeekdays = ref([])
const exceptionInput = ref('')
const exceptionDates = ref([])
const endDate = ref('')
const errorMessage = ref('')

const formattedDate = computed(() => {
  if (!props.selectedDate) return ''
  const [year, month, day] = props.selectedDate.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const text = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
})

const registrationsCount = computed(() => props.dayInfo?.registrations?.length || 0)

watch(
  () => [props.isOpen, props.selectedDate],
  ([opened]) => {
    if (!opened) return

    const currentStatus = props.dayInfo?.status
    status.value =
      currentStatus === 'open' || currentStatus === 'closed' || currentStatus === 'special'
        ? currentStatus
        : 'open'

    message.value = props.dayInfo?.label || ''
    recurrence.value = 'once'
    exceptionInput.value = ''
    exceptionDates.value = []
    endDate.value = ''
    errorMessage.value = ''

    // Pré-coche le jour de la semaine correspondant à la date cliquée
    if (props.selectedDate) {
      const [year, month, day] = props.selectedDate.split('-').map(Number)
      const weekday = new Date(year, month - 1, day).getDay()
      selectedWeekdays.value = [weekday]
    } else {
      selectedWeekdays.value = []
    }
  },
)

function addExceptionDate() {
  if (!exceptionInput.value) return
  if (!exceptionDates.value.includes(exceptionInput.value)) {
    exceptionDates.value.push(exceptionInput.value)
    exceptionDates.value.sort()
  }
  exceptionInput.value = ''
}

function removeExceptionDate(dateISO) {
  exceptionDates.value = exceptionDates.value.filter((d) => d !== dateISO)
}

function formatShortDate(dateISO) {
  const [year, month, day] = dateISO.split('-').map(Number)
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`
}

function handleClose() {
  if (props.loading) return
  emit('close')
}

function handleSubmit() {
  if (props.loading) return
  errorMessage.value = ''

  if (!props.selectedDate) {
    errorMessage.value = 'Aucune date sélectionnée.'
    return
  }

  // Inclut une date d'exception saisie même si l'utilisateur n'a pas cliqué sur "+"
  const finalExceptions = [...exceptionDates.value]
  if (exceptionInput.value && !finalExceptions.includes(exceptionInput.value)) {
    finalExceptions.push(exceptionInput.value)
  }
  finalExceptions.sort()

  if (recurrence.value === 'weekly') {
    if (selectedWeekdays.value.length === 0) {
      errorMessage.value = 'Veuillez sélectionner au moins un jour de la semaine.'
      return
    }
    if (!endDate.value) {
      errorMessage.value = 'Veuillez renseigner une date de fin pour la récurrence.'
      return
    }
    if (endDate.value < props.selectedDate) {
      errorMessage.value = 'La date de fin doit être postérieure ou égale à la date sélectionnée.'
      return
    }
  }

  const payload = {
    date: props.selectedDate,
    status: status.value,
    label: message.value.trim(),
    recurrence: recurrence.value === 'weekly' ? 'weekly' : 'none',
  }

  if (recurrence.value === 'weekly') {
    payload.weekdays = [...selectedWeekdays.value]
    payload.exceptions = finalExceptions
    payload.endDate = endDate.value
  }

  emit('save', payload)
}
</script>

<template>
  <BaseModal :is-open="isOpen" :title="formattedDate" @close="handleClose">
    <form class="admin-cal-form" @submit.prevent="handleSubmit">
      <!-- Alerte si des réservations existent déjà sur cette date -->
      <div
        v-if="registrationsCount > 0"
        :class="['alert-box', status === 'closed' ? 'alert-warning' : 'alert-info']"
        role="status"
      >
        {{ registrationsCount }}
        {{ registrationsCount > 1 ? 'pêcheurs sont déjà inscrits' : 'pêcheur est déjà inscrit' }}
        sur cette journée.
        <template v-if="status === 'closed'">
          La fermeture n'annule pas automatiquement leurs réservations existantes.
        </template>
      </div>

      <!-- Choix du statut -->
      <div class="admin-cal-radios" role="radiogroup" aria-label="Statut de la journée">
        <label class="admin-cal-radio">
          <input v-model="status" type="radio" value="open" />
          <span>Réservoir ouvert</span>
        </label>

        <label class="admin-cal-radio">
          <input v-model="status" type="radio" value="closed" />
          <span>Réservoir fermé</span>
        </label>

        <label class="admin-cal-radio">
          <input v-model="status" type="radio" value="special" />
          <span>Journée spéciale</span>
        </label>
      </div>

      <!-- Message optionnel -->
      <div class="admin-cal-inline-field">
        <label for="admin-day-message" class="admin-cal-label">Message</label>
        <input
          id="admin-day-message"
          v-model="message"
          type="text"
          class="admin-cal-input"
          placeholder="Saisir le message"
        />
      </div>

      <!-- Sélecteur de récurrence -->
      <div class="admin-cal-recurrence-row">
        <select
          id="admin-day-recurrence"
          v-model="recurrence"
          class="admin-cal-select"
          aria-label="Fréquence d'application"
        >
          <option value="once">Une seule fois</option>
          <option value="weekly">Toutes les semaines</option>
        </select>
      </div>

      <!-- Options affichées uniquement pour "Toutes les semaines" -->
      <div v-if="recurrence === 'weekly'" class="admin-cal-weekly-options">
        <div class="admin-cal-weekdays">
          <label
            v-for="day in weekDayOptions"
            :key="day.value"
            class="admin-cal-weekday-item"
          >
            <input
              v-model="selectedWeekdays"
              type="checkbox"
              :value="day.value"
              class="admin-cal-circle-check"
            />
            <span>{{ day.label }}</span>
          </label>
        </div>

        <div class="admin-cal-inline-field">
          <label for="admin-exception-date" class="admin-cal-label">Date d'exception</label>
          <div class="admin-cal-exception-control">
            <input
              id="admin-exception-date"
              v-model="exceptionInput"
              type="date"
              :min="selectedDate"
              :max="endDate || undefined"
              class="admin-cal-date-input"
            />
            <button
              type="button"
              class="admin-cal-add-btn"
              aria-label="Ajouter une date d'exception"
              title="Ajouter cette date d'exception"
              @click="addExceptionDate"
            >
              <Plus :size="15" />
            </button>
          </div>
        </div>

        <ul v-if="exceptionDates.length > 0" class="admin-cal-exceptions-list">
          <li v-for="dateISO in exceptionDates" :key="dateISO" class="admin-cal-exception-chip">
            <span>{{ formatShortDate(dateISO) }}</span>
            <button
              type="button"
              class="admin-cal-chip-remove"
              :aria-label="`Retirer le ${formatShortDate(dateISO)}`"
              @click="removeExceptionDate(dateISO)"
            >
              <X :size="13" />
            </button>
          </li>
        </ul>

        <div class="admin-cal-inline-field">
          <label for="admin-end-date" class="admin-cal-label">Date de fin</label>
          <input
            id="admin-end-date"
            v-model="endDate"
            type="date"
            :min="selectedDate"
            class="admin-cal-date-input"
            required
          />
        </div>
      </div>

      <div v-if="errorMessage" class="alert-box alert-danger" role="alert">
        {{ errorMessage }}
      </div>
    </form>

    <template #footer>
      <div class="admin-cal-modal-actions">
        <button
          type="button"
          class="btn-flow btn-flow-success"
          :disabled="loading"
          @click="handleSubmit"
        >
          {{ loading ? 'Enregistrement...' : 'Enregistrer' }}
        </button>
        <button
          type="button"
          class="btn-flow btn-flow-cancel"
          :disabled="loading"
          @click="handleClose"
        >
          Annuler
        </button>
      </div>
    </template>
  </BaseModal>
</template>
