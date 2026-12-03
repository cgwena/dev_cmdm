<script setup>
import { ref, computed, watch } from 'vue'
import { Calendar, UserPlus, Anchor } from 'lucide-vue-next'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseButton from '@/components/common/BaseButton.vue'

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
      availableSpots: 0,
      maxSpots: 15,
      label: '',
      registrations: [],
    }),
  },
})

const emit = defineEmits(['close', 'confirm'])

// TEMPORAIRE : flotte et nom du membre simulés avant branchement API / authStore
const ALL_BOATS = ['Bateau n°1', 'Bateau n°2', 'Bateau n°3']
const CURRENT_MEMBER_NAME = 'Jean Dupont'

const memberPassType = ref('pack') // 'pack' (lot de cartes) | 'daily' (achat carte journée)
const memberCardNumber = ref('')
const memberBoat = ref('')

const hasGuest = ref(false)
const guestName = ref('')
const guestCardNumber = ref('')
const guestBoat = ref('')

const errorMessage = ref('')

watch(
  () => props.isOpen,
  (opened) => {
    if (opened) {
      memberPassType.value = 'pack'
      memberCardNumber.value = ''
      memberBoat.value = ''
      hasGuest.value = false
      guestName.value = ''
      guestCardNumber.value = ''
      guestBoat.value = ''
      errorMessage.value = ''
    }
  },
)

watch(memberBoat, (newBoat) => {
  if (newBoat && newBoat === guestBoat.value) {
    guestBoat.value = ''
  }
})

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

const canAddGuest = computed(() => (props.dayInfo?.availableSpots || 0) >= 2)

const availableBoats = computed(() => {
  const bookedBoats = (props.dayInfo?.registrations || [])
    .map((reg) => reg.boat)
    .filter(Boolean)
  return ALL_BOATS.filter((boat) => !bookedBoats.includes(boat))
})

const availableGuestBoats = computed(() =>
  availableBoats.value.filter((boat) => boat !== memberBoat.value),
)

const totalSpots = computed(() => (hasGuest.value ? 2 : 1))

const totalToPay = computed(() => {
  let total = 0
  if (memberPassType.value === 'daily') total += 25
  if (memberBoat.value) total += 10
  if (hasGuest.value && guestBoat.value) total += 10
  return total
})

function handleSubmit() {
  errorMessage.value = ''

  if (memberPassType.value === 'pack' && !memberCardNumber.value.trim()) {
    errorMessage.value = 'Veuillez saisir le numéro de la carte de votre lot.'
    return
  }

  if (hasGuest.value && !guestName.value.trim()) {
    errorMessage.value = 'Veuillez renseigner le prénom et le nom de votre invité.'
    return
  }

  if (hasGuest.value && !guestCardNumber.value.trim()) {
    errorMessage.value = 'Veuillez saisir le numéro de la carte invité.'
    return
  }

  if (totalSpots.value > (props.dayInfo?.availableSpots || 0)) {
    errorMessage.value = "Il n'y a plus assez de places disponibles pour cette journée."
    return
  }

  const now = Date.now()
  const newEntries = [
    {
      id: now,
      name: CURRENT_MEMBER_NAME,
      // 'subscription' correspond au badge gris foncé (carte issue d'un lot) dans le calendrier
      type: memberPassType.value === 'pack' ? 'subscription' : 'daily',
      boat: memberBoat.value || null,
    },
  ]

  if (hasGuest.value) {
    newEntries.push({
      id: now + 1,
      name: `${guestName.value.trim()} (Invité)`,
      type: 'subscription',
      boat: guestBoat.value || null,
    })
  }

  const boughtDailyCard = memberPassType.value === 'daily'
  const requiresPayment = totalToPay.value > 0

  emit('confirm', {
    date: props.selectedDate,
    memberName: CURRENT_MEMBER_NAME,
    memberPassType: memberPassType.value,
    cardNumber: memberPassType.value === 'pack' ? memberCardNumber.value.trim() : null,
    memberBoat: memberBoat.value || null,
    hasGuest: hasGuest.value,
    guestName: hasGuest.value ? guestName.value.trim() : '',
    guestCardNumber: hasGuest.value ? guestCardNumber.value.trim() : null,
    guestBoat: hasGuest.value ? guestBoat.value || null : null,
    boughtDailyCard,
    totalToPay: totalToPay.value,
    requiresPayment,
    entries: newEntries,
  })
}
</script>

<template>
  <BaseModal :is-open="isOpen" title="Réserver une journée" @close="emit('close')">
    <form class="booking-modal-form" @submit.prevent="handleSubmit">
      <!-- En-tête récapitulatif du jour -->
      <div class="booking-summary-bar">
        <div class="booking-summary-date">
          <Calendar :size="18" />
          <span>{{ formattedDate }}</span>
        </div>
        <span class="booking-spots-badge">
          {{ dayInfo.availableSpots }}
          {{ dayInfo.availableSpots > 1 ? 'places libres' : 'place libre' }}
        </span>
      </div>

      <p v-if="dayInfo.label" class="booking-special-note">
        Journée spéciale : <strong>{{ dayInfo.label }}</strong>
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
              <strong>Acheter une carte journalière (25 €)</strong>
              <span>Paiement HelloAsso, carte envoyée par mail et imprimable</span>
            </div>
          </label>
        </div>

        <BaseInput
          v-if="memberPassType === 'pack'"
          id="member-card-number"
          v-model="memberCardNumber"
          label="Numéro de la carte utilisée"
          placeholder="Ex. 2012545"
          required
        />

        <div class="form-group">
          <label for="member-boat" class="form-label booking-icon-label">
            <Anchor :size="16" />
            <span>Option bateau (+10 €)</span>
          </label>
          <select id="member-boat" v-model="memberBoat" class="form-control booking-select">
            <option value="">Pêche du bord (sans bateau)</option>
            <option v-for="boat in availableBoats" :key="boat" :value="boat">
              {{ boat }}
            </option>
          </select>
          <p v-if="availableBoats.length === 0" class="booking-helper-text">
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
            placeholder="Ex. 2012599"
            required
          />

          <div class="form-group">
            <label for="guest-boat" class="form-label booking-icon-label">
              <Anchor :size="16" />
              <span>Bateau pour l'invité</span>
            </label>
            <select id="guest-boat" v-model="guestBoat" class="form-control booking-select">
              <option value="">
                {{ memberBoat ? 'Partage mon bateau / du bord' : 'Pêche du bord (sans bateau)' }}
              </option>
              <option v-for="boat in availableGuestBoats" :key="boat" :value="boat">
                {{ boat }} (+10 €)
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
        <BaseButton variant="secondary" @click="emit('close')">Annuler</BaseButton>
        <BaseButton variant="accent" @click="handleSubmit">
          Confirmer la réservation
        </BaseButton>
      </div>
    </template>
  </BaseModal>
</template>
