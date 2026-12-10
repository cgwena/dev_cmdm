<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/bookingStore'
import { useCardsStore } from '@/stores/cardsStore'
import BaseCard from '@/components/common/BaseCard.vue'

const router = useRouter()
const bookingStore = useBookingStore()
const cardsStore = useCardsStore()

const errorMessage = ref('')

const booking = computed(() => bookingStore.currentBooking)

const memberReservation = computed(
  () => booking.value?.reservations?.find((r) => !r.isGuest) || null,
)

const guestReservation = computed(
  () => booking.value?.reservations?.find((r) => r.isGuest) || null,
)

const formattedDate = computed(() => {
  if (!booking.value?.bookingDate) return ''
  const [year, month, day] = booking.value.bookingDate.split('-').map(Number)
  return new Intl.DateTimeFormat('fr-FR').format(new Date(year, month - 1, day))
})

const formulaLabel = computed(() => {
  if (!memberReservation.value) return ''
  const base =
    memberReservation.value.passType === 'daily'
      ? 'Carte journalière'
      : `Carte de votre lot (n° ${memberReservation.value.cardNumber})`
  return memberReservation.value.boatLabel ? `${base} avec bateau` : base
})

const guestDisplayName = computed(() =>
  (guestReservation.value?.displayName || '').replace(/\s*\(Invité\)$/, ''),
)

function goToPayment() {
  router.push({ name: 'booking-payment' })
}

async function handleCancel() {
  errorMessage.value = ''

  try {
    if (memberReservation.value?._id) {
      await bookingStore.cancelReservation(memberReservation.value._id)
      await Promise.allSettled([cardsStore.fetchMyCards()])
    }
    bookingStore.clearBooking()
    router.push({ name: 'calendar' })
  } catch (err) {
    errorMessage.value = err.message || 'Impossible d’annuler la réservation.'
  }
}
</script>

<template>
  <div class="booking-flow-page">
    <BaseCard v-if="booking && memberReservation" class="booking-flow-card">
      <div class="summary-content">
        <h1 class="summary-heading">Récapitulatif de la commande</h1>

        <div class="summary-lines">
          <p>Date : {{ formattedDate }}</p>
          <p>{{ formulaLabel }}</p>
          <p v-if="memberReservation.boatLabel">
            Bateau sélectionné : {{ memberReservation.boatLabel }}
          </p>

          <template v-if="guestReservation">
            <p class="summary-guest-line">
              Invité : {{ guestDisplayName }}
              <template v-if="guestReservation.cardNumber">
                (Carte invité n° {{ guestReservation.cardNumber }})
              </template>
            </p>
            <p v-if="guestReservation.boatLabel">
              Bateau invité : {{ guestReservation.boatLabel }}
            </p>
          </template>

          <p class="summary-price">Tarif : {{ booking.totalAmount }} €</p>
        </div>

        <div v-if="errorMessage" class="alert-box alert-danger" role="alert">
          {{ errorMessage }}
        </div>

        <div class="flow-actions">
          <button
            type="button"
            class="btn-flow btn-flow-success"
            :disabled="bookingStore.loading"
            @click="goToPayment"
          >
            Payer avec HelloAsso
          </button>
          <button
            type="button"
            class="btn-flow btn-flow-cancel"
            :disabled="bookingStore.loading"
            @click="handleCancel"
          >
            {{ bookingStore.loading ? 'Annulation...' : 'Annuler' }}
          </button>
        </div>
      </div>
    </BaseCard>

    <BaseCard v-else class="booking-flow-card">
      <div class="confirmation-content">
        <p>Aucune réservation en cours.</p>
        <div class="flow-actions">
          <button
            type="button"
            class="btn-flow btn-flow-secondary"
            @click="router.push({ name: 'calendar' })"
          >
            Retour au calendrier
          </button>
        </div>
      </div>
    </BaseCard>
  </div>
</template>
