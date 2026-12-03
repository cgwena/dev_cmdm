<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Printer } from 'lucide-vue-next'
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
      v-if="booking"
      :class="['booking-flow-card', { 'is-subscription-card': !booking.boughtDailyCard }]"
    >
      <div class="confirmation-content">
        <p class="confirmation-main-text">
          {{ booking.memberName }}, votre réservation pour le {{ formattedDate }}<br />
          est confirmée.
        </p>

        <!-- Cas 1 : Carte issue d'un lot (pas d'impression nécessaire) -->
        <template v-if="!booking.boughtDailyCard">
          <p class="confirmation-sub-text">
            Pensez à apporter votre carte n° {{ booking.cardNumber }}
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

        <p v-if="booking.memberBoat" class="confirmation-card-reminder">
          Bateau réservé : <strong>{{ booking.memberBoat }}</strong>
        </p>

        <p v-if="booking.hasGuest" class="confirmation-guest-note">
          Invité inscrit : <strong>{{ booking.guestName }}</strong> — Pensez à apporter la carte
          invité n° <strong>{{ booking.guestCardNumber }}</strong>
          <template v-if="booking.guestBoat"> ({{ booking.guestBoat }})</template>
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
