<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Printer } from 'lucide-vue-next'
import { useBookingStore } from '@/stores/bookingStore'
import { useAuthStore } from '@/stores/authStore'
import BaseCard from '@/components/common/BaseCard.vue'

const router = useRouter()
const bookingStore = useBookingStore()
const authStore = useAuthStore()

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

const memberName = computed(
  () => memberReservation.value?.displayName || authStore.fullName || 'Membre',
)

const boughtDailyCard = computed(() => memberReservation.value?.passType === 'daily')

const guestDisplayName = computed(() =>
  (guestReservation.value?.displayName || '').replace(/\s*\(Invité\)$/, ''),
)

function handlePrint() {
  window.print()
}

function backToCalendar() {
  bookingStore.clearBooking()
  router.push({ name: 'calendar' })
}
</script>

<template>
  <div class="booking-flow-page">
    <BaseCard
      v-if="booking && memberReservation"
      :class="['booking-flow-card', { 'is-subscription-card': !boughtDailyCard }]"
    >
      <div class="confirmation-content">
        <p class="confirmation-main-text">
          {{ memberName }}, votre réservation pour le {{ formattedDate }}<br />
          est confirmée.
        </p>

        <!-- Cas 1 : Carte issue d'un lot (pas d'impression nécessaire) -->
        <template v-if="!boughtDailyCard">
          <p v-if="memberReservation.cardNumber" class="confirmation-sub-text">
            Pensez à apporter votre carte n° {{ memberReservation.cardNumber }}
          </p>
        </template>

        <!-- Cas 2 : Carte journalière achetée en ligne -->
        <template v-else>
          <p class="confirmation-sub-text">Votre carte vous a été envoyée par mail</p>
          <p class="confirmation-print-text">Vous pouvez également l'imprimer ici.</p>

          <div class="flow-actions no-print">
            <button type="button" class="btn-flow btn-flow-success" @click="handlePrint">
              <Printer :size="18" />
              <span>Imprimer</span>
            </button>
          </div>
        </template>

        <p v-if="memberReservation.boatLabel" class="confirmation-card-reminder">
          Bateau réservé : <strong>{{ memberReservation.boatLabel }}</strong>
        </p>

        <p v-if="guestReservation" class="confirmation-guest-note">
          Invité inscrit : <strong>{{ guestDisplayName }}</strong>
          <template v-if="guestReservation.cardNumber">
            — Pensez à apporter la carte invité n° <strong>{{ guestReservation.cardNumber }}</strong>
          </template>
          <template v-if="guestReservation.boatLabel">
            ({{ guestReservation.boatLabel }})
          </template>
        </p>

        <div class="confirmation-back no-print">
          <button type="button" class="text-link-btn" @click="backToCalendar">
            Retour au calendrier
          </button>
        </div>
      </div>
    </BaseCard>

    <BaseCard v-else class="booking-flow-card">
      <div class="confirmation-content">
        <p>Aucune confirmation à afficher.</p>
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
