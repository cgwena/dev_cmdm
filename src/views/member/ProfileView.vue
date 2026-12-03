<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMemberStore } from '@/stores/memberStore'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const router = useRouter()
const memberStore = useMemberStore()

const isCardsModalOpen = ref(false)
const isBuyPackModalOpen = ref(false)
const tripToCancel = ref(null)

function goToEditProfile() {
  router.push({ name: 'profile-edit' })
}

function handlePrintCard() {
  window.print()
}

function askCancelTrip(trip) {
  tripToCancel.value = trip
}

function confirmCancelTrip() {
  if (!tripToCancel.value) return
  memberStore.cancelUpcomingTrip(tripToCancel.value.id)
  tripToCancel.value = null
}
</script>

<template>
  <div class="profile-page">
    <div class="profile-grid">
      <!-- Colonne gauche : Coordonnées + Mes cartes -->
      <div class="profile-sidebar">
        <BaseCard class="profile-card">
          <div class="profile-identity">
            <p class="profile-name">
              {{ memberStore.profile.lastName }} {{ memberStore.profile.firstName }}
            </p>
            <p>tél : {{ memberStore.profile.phone }}</p>
            <p>Mail : {{ memberStore.profile.email }}</p>
          </div>

          <div class="profile-card-cta">
            <button type="button" class="btn-account btn-account-green" @click="goToEditProfile">
              Modifier
            </button>
          </div>
        </BaseCard>

        <BaseCard class="profile-card profile-cards-box">
          <h2 class="profile-section-title">Mes cartes</h2>

          <p class="profile-cards-count">
            Il vous reste {{ memberStore.remainingMemberCardsCount }}
            {{ memberStore.remainingMemberCardsCount > 1 ? 'cartes' : 'carte' }}
          </p>

          <p v-if="memberStore.remainingGuestCardsCount > 0" class="profile-guest-count">
            (+ {{ memberStore.remainingGuestCardsCount }}
            {{ memberStore.remainingGuestCardsCount > 1 ? 'cartes invités' : 'carte invité' }})
          </p>

          <button type="button" class="text-link-btn" @click="isCardsModalOpen = true">
            Voir le détail
          </button>

          <div class="profile-card-cta">
            <button
              type="button"
              class="btn-account btn-account-green"
              @click="isBuyPackModalOpen = true"
            >
              Acheter un carnet
            </button>
          </div>
        </BaseCard>
      </div>

      <!-- Colonne droite : Prochaines sorties + Historique -->
      <div class="profile-main">
        <BaseCard class="profile-card">
          <h2 class="profile-section-title">Prochaines sorties</h2>

          <div v-if="memberStore.upcomingTrips.length > 0" class="trips-list">
            <div v-for="trip in memberStore.upcomingTrips" :key="trip.id" class="trip-row">
              <span class="trip-date">{{ trip.date }}</span>

              <span :class="['trip-pill', trip.boat ? 'trip-pill-boat' : 'trip-pill-no-boat']">
                {{ trip.boat || 'Pas de bateau club' }}
              </span>

              <button
                v-if="trip.passType === 'daily'"
                type="button"
                class="trip-pill trip-pill-print"
                @click="handlePrintCard"
              >
                Imprimer la carte
              </button>
              <span v-else class="trip-pill trip-pill-card">
                Carte n°{{ trip.cardNumber }}
              </span>

              <button
                type="button"
                class="trip-pill trip-pill-cancel"
                @click="askCancelTrip(trip)"
              >
                Annuler
              </button>
            </div>
          </div>

          <p v-else class="profile-empty-text">Aucune sortie programmée pour le moment.</p>
        </BaseCard>

        <BaseCard class="profile-card">
          <h2 class="profile-section-title">Historique</h2>

          <div v-if="memberStore.pastTrips.length > 0" class="trips-list">
            <div v-for="trip in memberStore.pastTrips" :key="trip.id" class="trip-row is-history">
              <span class="trip-date">{{ trip.date }}</span>

              <span :class="['trip-pill', trip.boat ? 'trip-pill-boat' : 'trip-pill-no-boat']">
                {{ trip.boat || 'Pas de bateau club' }}
              </span>

              <span class="trip-pill trip-pill-card">
                {{ trip.cardNumber ? `Carte n°${trip.cardNumber}` : 'Carte journalière' }}
              </span>
            </div>
          </div>

          <p v-else class="profile-empty-text">Aucune sortie passée enregistrée.</p>
        </BaseCard>
      </div>
    </div>

    <!-- Modale : Détail des cartes -->
    <BaseModal
      :is-open="isCardsModalOpen"
      title="Détail de mes cartes"
      @close="isCardsModalOpen = false"
    >
      <div class="cards-detail-list">
        <div v-for="card in memberStore.cards" :key="card.number" class="cards-detail-row">
          <div>
            <strong>Carte n° {{ card.number }}</strong>
            <span class="cards-detail-meta">{{ card.pack }}</span>
          </div>

          <span
            :class="[
              'cards-status-pill',
              card.status === 'available' ? 'is-available' : 'is-used',
            ]"
          >
            {{ card.status === 'available' ? 'Disponible' : `Utilisée (${card.usedDate})` }}
          </span>
        </div>
      </div>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="isCardsModalOpen = false">Fermer</BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Modale : Confirmation d'annulation d'une sortie -->
    <BaseModal
      :is-open="tripToCancel !== null"
      title="Annuler cette sortie ?"
      @close="tripToCancel = null"
    >
      <p v-if="tripToCancel" class="cancel-confirm-text">
        Confirmez-vous l'annulation de votre réservation du
        <strong>{{ tripToCancel.date }}</strong>
        <template v-if="tripToCancel.boat"> ({{ tripToCancel.boat }})</template> ?
        <template v-if="tripToCancel.cardNumber">
          Votre carte n° {{ tripToCancel.cardNumber }} sera automatiquement remise à disposition.
        </template>
      </p>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="tripToCancel = null">Conserver</BaseButton>
          <button type="button" class="btn-flow btn-flow-cancel" @click="confirmCancelTrip">
            Confirmer l'annulation
          </button>
        </div>
      </template>
    </BaseModal>

    <!-- Modale tampon : Achat d'un carnet (futur branchement HelloAsso) -->
    <BaseModal
      :is-open="isBuyPackModalOpen"
      title="Acheter un carnet de cartes"
      @close="isBuyPackModalOpen = false"
    >
      <div class="pack-purchase-info">
        <p>Choisissez prochainement votre carnet via le module sécurisé HelloAsso :</p>
        <ul class="pack-options-list">
          <li><strong>Lot de 10 cartes</strong> (inclut 1 carte invité)</li>
          <li><strong>Lot de 25 cartes</strong> (inclut 2 cartes invités)</li>
        </ul>
      </div>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="isBuyPackModalOpen = false">Fermer</BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
