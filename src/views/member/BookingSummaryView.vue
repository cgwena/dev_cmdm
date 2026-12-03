<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/bookingStore'
import BaseCard from '@/components/common/BaseCard.vue'

const router = useRouter()
const bookingStore = useBookingStore()

const booking = computed(() => bookingStore.currentBooking)

const formattedDate = computed(() => {
  if (!booking.value?.date) return ''
  const [year, month, day] = booking.value.date.split('-').map(Number)
  return new Intl.DateTimeFormat('fr-FR').format(new Date(year, month - 1, day))
})

const formulaLabel = computed(() => {
  if (!booking.value) return ''
  const base =
    booking.value.memberPassType === 'daily'
      ? 'Carte journalière'
      : `Carte de votre lot (n° ${booking.value.cardNumber})`
  return booking.value.memberBoat ? `${base} avec bateau` : base
})

function goToPayment() {
  router.push({ name: 'booking-payment' })
}

function handleCancel() {
  bookingStore.clearBooking()
  router.push({ name: 'calendar' })
}
</script>

<template>
  <div class="booking-flow-page">
    <BaseCard v-if="booking" class="booking-flow-card">
      <div class="summary-content">
        <h1 class="summary-heading">Récapitulatif de la commande</h1>

        <div class="summary-lines">
          <p>Date : {{ formattedDate }}</p>
          <p>{{ formulaLabel }}</p>
          <p v-if="booking.memberBoat">Bateau sélectionné : {{ booking.memberBoat }}</p>

          <template v-if="booking.hasGuest">
            <p class="summary-guest-line">
              Invité : {{ booking.guestName }} (Carte invité n° {{ booking.guestCardNumber }})
            </p>
            <p v-if="booking.guestBoat">Bateau invité : {{ booking.guestBoat }}</p>
          </template>

          <p class="summary-price">Tarif : {{ booking.totalToPay }} €</p>
        </div>

        <div class="flow-actions">
          <button type="button" class="btn-flow btn-flow-success" @click="goToPayment">
            Payer avec HelloAsso
          </button>
          <button type="button" class="btn-flow btn-flow-cancel" @click="handleCancel">
            Annuler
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
