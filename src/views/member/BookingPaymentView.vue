<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { CreditCard, ShieldCheck } from 'lucide-vue-next'
import { useBookingStore } from '@/stores/bookingStore'
import BaseCard from '@/components/common/BaseCard.vue'

const router = useRouter()
const bookingStore = useBookingStore()

const booking = computed(() => bookingStore.currentBooking)

function simulateSuccessPayment() {
  bookingStore.markAsPaid()
  router.push({ name: 'booking-confirmation' })
}

function goBackToSummary() {
  router.push({ name: 'booking-summary' })
}
</script>

<template>
  <div class="booking-flow-page">
    <BaseCard v-if="booking" class="booking-flow-card">
      <div class="payment-content">
        <div class="payment-icon-badge">
          <CreditCard :size="28" />
        </div>

        <h1 class="summary-heading">Paiement sécurisé HelloAsso</h1>
        <p class="payment-amount">
          Montant à régler : <strong>{{ booking.totalAmount }} €</strong>
        </p>

        <!-- TODO (HelloAsso) : intégrer ici le widget / redirection checkout HelloAsso -->
        <div class="helloasso-placeholder">
          <ShieldCheck :size="22" />
          <p>
            Module de paiement <strong>HelloAsso</strong> à connecter ultérieurement.
            Utilisez le bouton ci-dessous pour simuler la validation du règlement.
          </p>
        </div>

        <div class="flow-actions">
          <button type="button" class="btn-flow btn-flow-success" @click="simulateSuccessPayment">
            Simuler le paiement réussi
          </button>
          <button type="button" class="btn-flow btn-flow-cancel" @click="goBackToSummary">
            Retour au récapitulatif
          </button>
        </div>
      </div>
    </BaseCard>

    <BaseCard v-else class="booking-flow-card">
      <div class="confirmation-content">
        <p>Aucune commande en attente de paiement.</p>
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
