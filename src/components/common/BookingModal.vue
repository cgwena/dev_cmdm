<script setup>
import { ref, computed, watch } from 'vue'
import { Calendar, UserPlus, Anchor } from 'lucide-vue-next'
import { useBookingStore } from '@/stores/bookingStore'
import { useCalendarStore } from '@/stores/calendarStore'
import { useSettingsStore } from '@/stores/settingsStore'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const bookingStore = useBookingStore()
const calendarStore = useCalendarStore()
const settingsStore = useSettingsStore()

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
      remainingSpots: 0,
      availableSpots: 0,
      maxSpots: 15,
      label: '',
      bookings: [],
    }),
  },
})

const emit = defineEmits(['close', 'confirm'])

// Champs du formulaire
const memberPassType = ref('pack') // 'pack' | 'daily'
const memberCardNumber = ref('')
const memberBoatId = ref('')

const hasGuest = ref(false)
const guestName = ref('')
const guestCardNumber = ref('')
const guestBoatId = ref('')

const errorMessage = ref('')

// Réinitialise le formulaire à chaque ouverture ou changement de date
watch(
  () => [props.isOpen, props.selectedDate],
  ([opened]) => {
    if (!opened) return

    memberPassType.value = 'pack'
    memberCardNumber.value = ''
    memberBoatId.value = ''
    hasGuest.value = false
    guestName.value = ''
    guestCardNumber.value = ''
    guestBoatId.value = ''
    errorMessage.value = ''
  },
)

// Empêche de sélectionner le même bateau pour le titulaire et l'invité
watch(memberBoatId, (newBoatId) => {
  if (newBoatId && newBoatId === guestBoatId.value) {
    guestBoatId.value = ''
  }
})

// Priorité aux données temps réel renvoyées par GET /api/calendar/:date
const liveDay = computed(() =>
  calendarStore.selectedDay?.date === props.selectedDate ? calendarStore.selectedDay : null,
)

const remainingSpots = computed(
  () =>
    liveDay.value?.remainingSpots ??
    props.dayInfo?.remainingSpots ??
    props.dayInfo?.availableSpots ??
    0,
)

const dayLabel = computed(() => liveDay.value?.label || props.dayInfo?.label || '')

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

const canAddGuest = computed(() => remainingSpots.value >= 2)

watch(canAddGuest, (allowed) => {
  if (!allowed) {
    hasGuest.value = false
  }
})

const availableBoats = computed(() => {
  const boats = liveDay.value?.boats || []
  return boats
    .filter((boat) => !boat.isBooked)
    .map((boat) => ({ ...boat, id: boat._id || boat.id }))
})

const availableGuestBoats = computed(() =>
  availableBoats.value.filter((boat) => boat.id !== memberBoatId.value),
)

const dailyCardPrice = computed(() => settingsStore.prices.cardWithoutBoat)
const boatPrice = computed(() => settingsStore.boatSupplement)

const totalSpots = computed(() => (hasGuest.value ? 2 : 1))

const totalToPay = computed(() => {
  let total = 0
  if (memberPassType.value === 'daily') total += dailyCardPrice.value
  if (memberBoatId.value) total += boatPrice.value
  if (hasGuest.value && guestBoatId.value) total += boatPrice.value
  return total
})

const isBusy = computed(() => bookingStore.loading || calendarStore.loading)

function handleClose() {
  if (bookingStore.loading) return
  emit('close')
}

async function handleSubmit() {
  if (isBusy.value) return
  errorMessage.value = ''

  if (!props.selectedDate) {
    errorMessage.value = 'Aucune date sélectionnée.'
    return
  }

  if (memberPassType.value === 'pack' && !memberCardNumber.value.trim()) {
    errorMessage.value = 'Veuillez saisir le numéro de votre carte de lot.'
    return
  }

  if (hasGuest.value) {
    if (!canAddGuest.value) {
      errorMessage.value = 'Il ne reste pas assez de places pour inscrire un invité.'
      return
    }
    if (!guestName.value.trim()) {
      errorMessage.value = 'Veuillez renseigner le prénom et le nom de votre invité.'
      return
    }
    if (!guestCardNumber.value.trim()) {
      errorMessage.value = 'Veuillez saisir le numéro de la carte invité.'
      return
    }
  }

  try {
    const booking = await bookingStore.createReservation({
      bookingDate: props.selectedDate,
      passType: memberPassType.value,
      cardNumber: memberPassType.value === 'pack' ? memberCardNumber.value.trim() : undefined,
      boatId: memberBoatId.value || null,
      guest: hasGuest.value
        ? {
            name: guestName.value.trim(),
            passType: 'guest_card',
            cardNumber: guestCardNumber.value.trim(),
            boatId: guestBoatId.value || null,
          }
        : null,
    })

    emit('confirm', booking)
  } catch (err) {
    errorMessage.value = err.message || 'Une erreur est survenue lors de la réservation.'
  }
}
</script>

<template>
  <BaseModal :is-open="isOpen" title="Réserver une journée" @close="handleClose">
    <form class="booking-modal-form" @submit.prevent="handleSubmit">
      <!-- En-tête récapitulatif du jour -->
      <div class="booking-summary-bar">
        <div class="booking-summary-date">
          <Calendar :size="18" />
          <span>{{ formattedDate }}</span>
        </div>
        <span class="booking-spots-badge">
          {{ remainingSpots }}
          {{ remainingSpots > 1 ? 'places libres' : 'place libre' }}
        </span>
      </div>

      <p v-if="dayLabel" class="booking-special-note">
        Journée spéciale : <strong>{{ dayLabel }}</strong>
      </p>

      <!-- Bloc 1 : Réservation du membre -->
      <fieldset class="booking-section">
        <legend class="booking-section-title">Ma réservation</legend>

        <div class="booking-radio-group">
          <label :class="['booking-radio-card', { 'is-selected': memberPassType === 'pack' }]">
            <input v-model="memberPassType" type="radio" value="pack" />
            <div>
              <strong>Utiliser une carte de mon lot</strong>
              <span>Lot de 10 ou 25 cartes déjà acheté (aucune impression requise)</span>
            </div>
          </label>

          <label :class="['booking-radio-card', { 'is-selected': memberPassType === 'daily' }]">
            <input v-model="memberPassType" type="radio" value="daily" />
            <div>
              <strong>Acheter une carte journalière ({{ dailyCardPrice }} €)</strong>
              <span>Paiement HelloAsso, carte envoyée par mail et imprimable</span>
            </div>
          </label>
        </div>

        <BaseInput
          v-if="memberPassType === 'pack'"
          id="member-card-number"
          v-model="memberCardNumber"
          label="Numéro de la carte utilisée"
          placeholder="Ex. 2012503"
          required
        />

        <div class="form-group">
          <label for="member-boat" class="form-label booking-icon-label">
            <Anchor :size="16" />
            <span>Option bateau (+{{ boatPrice }} €)</span>
          </label>
          <select
            id="member-boat"
            v-model="memberBoatId"
            class="form-control booking-select"
            :disabled="calendarStore.loading"
          >
            <option value="">Pêche du bord (sans bateau)</option>
            <option v-for="boat in availableBoats" :key="boat.id" :value="boat.id">
              Bateau n°{{ boat.boatNumber }} (Modèle {{ boat.model }})
            </option>
          </select>
          <p v-if="calendarStore.loading" class="booking-helper-text">
            Chargement des bateaux disponibles...
          </p>
          <p v-else-if="availableBoats.length === 0" class="booking-helper-text">
            Tous les bateaux sont déjà réservés pour cette date.
          </p>
        </div>
      </fieldset>

      <!-- Bloc 2 : Ajout d'un invité (uniquement via carte invité issue d'un lot) -->
      <fieldset class="booking-section">
        <legend class="booking-section-title">Invité</legend>

        <label :class="['guest-toggle-box', { 'is-disabled': !canAddGuest }]">
          <input v-model="hasGuest" type="checkbox" :disabled="!canAddGuest" />
          <UserPlus :size="18" />
          <div>
            <strong>Inscrire un invité avec une carte invité</strong>
            <span v-if="!canAddGuest">
              Indisponible : il ne reste qu'une seule place sur cette journée.
            </span>
            <span v-else>
              Utilise une carte invité issue d'un lot (1 par lot de 10, 2 par lot de 25).
            </span>
          </div>
        </label>

        <div v-if="hasGuest" class="guest-fields">
          <BaseInput
            id="guest-name"
            v-model="guestName"
            label="Prénom et nom de l'invité"
            placeholder="Ex. Marc Lefèvre"
            required
          />

          <BaseInput
            id="guest-card-number"
            v-model="guestCardNumber"
            label="Numéro de la carte invité"
            placeholder="Ex. 20125INV"
            required
          />

          <div class="form-group">
            <label for="guest-boat" class="form-label booking-icon-label">
              <Anchor :size="16" />
              <span>Bateau pour l'invité</span>
            </label>
            <select
              id="guest-boat"
              v-model="guestBoatId"
              class="form-control booking-select"
              :disabled="calendarStore.loading"
            >
              <option value="">
                {{ memberBoatId ? 'Partage mon bateau / du bord' : 'Pêche du bord (sans bateau)' }}
              </option>
              <option v-for="boat in availableGuestBoats" :key="boat.id" :value="boat.id">
                Bateau n°{{ boat.boatNumber }} (+{{ boatPrice }} €)
              </option>
            </select>
          </div>
        </div>
      </fieldset>

      <!-- Récapitulatif & erreurs -->
      <div class="booking-total-box">
        <span>Places réservées : <strong>{{ totalSpots }}</strong></span>
        <span>
          À régler :
          <strong>{{ totalToPay > 0 ? `${totalToPay} €` : '0 € (cartes déjà acquises)' }}</strong>
        </span>
      </div>

      <div v-if="errorMessage" class="alert-box alert-danger" role="alert">
        {{ errorMessage }}
      </div>
    </form>

    <template #footer>
      <div class="modal-actions">
        <BaseButton variant="secondary" :disabled="bookingStore.loading" @click="handleClose">
          Annuler
        </BaseButton>
        <BaseButton variant="accent" :disabled="isBusy" @click="handleSubmit">
          {{ bookingStore.loading ? 'Validation en cours...' : 'Confirmer la réservation' }}
        </BaseButton>
      </div>
    </template>
  </BaseModal>
</template>
