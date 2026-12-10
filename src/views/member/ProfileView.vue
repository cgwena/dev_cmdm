<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { CreditCard, Calendar, Copy, Check } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/authStore'
import { useCardsStore } from '@/stores/cardsStore'
import { useBookingStore } from '@/stores/bookingStore'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const authStore = useAuthStore()
const cardsStore = useCardsStore()
const bookingStore = useBookingStore()

// Formulaire profil (authStore)
const profileForm = ref({
  lastName: '',
  firstName: '',
  email: '',
  phone: '',
  address: '',
  postalCode: '',
  city: '',
  birthDate: '',
  password: '',
})

const profileFeedback = ref('')
const profileError = ref('')

// Annulation d'une sortie (bookingStore)
const tripToCancel = ref(null)
const cancelError = ref('')
const isCancelling = ref(false)

// Copie rapide d'un numéro de carte
const copiedCardNumber = ref('')

function fillProfileForm(user) {
  if (!user) return
  profileForm.value = {
    lastName: user.lastName || '',
    firstName: user.firstName || '',
    email: user.email || '',
    phone: user.phone || '',
    address: user.address?.street || '',
    postalCode: user.address?.postalCode || '',
    city: user.address?.city || '',
    birthDate: user.birthDate ? String(user.birthDate).slice(0, 10) : '',
    password: '',
  }
}

watch(
  () => authStore.user,
  (user) => {
    fillProfileForm(user)
  },
  { immediate: true },
)

onMounted(async () => {
  await Promise.allSettled([
    cardsStore.fetchMyCards(),
    bookingStore.fetchMyReservations(),
  ])
})

const upcomingTrips = computed(() => bookingStore.myReservations.upcoming || [])
const pastTrips = computed(() => bookingStore.myReservations.past || [])

function formatDateFR(isoDate) {
  if (!isoDate) return ''
  const [y, m, d] = String(isoDate).slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

function formatCardStatus(status) {
  if (status === 'available') return 'Disponible'
  if (status === 'used') return 'Utilisée'
  return 'Annulée'
}

async function handleSaveProfile() {
  profileFeedback.value = ''
  profileError.value = ''

  if (
    !profileForm.value.lastName.trim() ||
    !profileForm.value.firstName.trim() ||
    !profileForm.value.email.trim()
  ) {
    profileError.value = "Le nom, le prénom et l'email sont obligatoires."
    return
  }

  if (profileForm.value.password && profileForm.value.password.length < 8) {
    profileError.value = 'Le nouveau mot de passe doit contenir au moins 8 caractères.'
    return
  }

  const payload = {
    lastName: profileForm.value.lastName.trim(),
    firstName: profileForm.value.firstName.trim(),
    email: profileForm.value.email.trim(),
    phone: profileForm.value.phone.trim(),
    birthDate: profileForm.value.birthDate || null,
    address: {
      street: profileForm.value.address.trim(),
      postalCode: profileForm.value.postalCode.trim(),
      city: profileForm.value.city.trim(),
    },
  }

  if (profileForm.value.password) {
    payload.password = profileForm.value.password
  }

  try {
    await authStore.updateProfile(payload)
    profileForm.value.password = ''
    profileFeedback.value = 'Vos informations personnelles ont bien été mises à jour.'
  } catch (err) {
    profileError.value = err.message || 'Impossible de mettre à jour votre profil.'
  }
}

async function copyCardNumber(cardNumber) {
  try {
    await navigator.clipboard.writeText(cardNumber)
    copiedCardNumber.value = cardNumber
    setTimeout(() => {
      if (copiedCardNumber.value === cardNumber) {
        copiedCardNumber.value = ''
      }
    }, 2000)
  } catch {
    // Le navigateur bloque parfois le presse-papiers hors contexte HTTPS
  }
}

function handlePrintCard() {
  window.print()
}

function askCancelTrip(trip) {
  cancelError.value = ''
  tripToCancel.value = trip
}

function closeCancelModal() {
  if (isCancelling.value) return
  cancelError.value = ''
  tripToCancel.value = null
}

async function confirmCancelTrip() {
  if (!tripToCancel.value) return

  isCancelling.value = true
  cancelError.value = ''

  try {
    await bookingStore.cancelReservation(tripToCancel.value._id)
    // Si l'annulation a réussi en base, un échec réseau sur le rafraîchissement
    // des cartes ne doit pas laisser la modale ouverte avec une fausse erreur.
    await Promise.allSettled([cardsStore.fetchMyCards()])
    tripToCancel.value = null
  } catch (err) {
    cancelError.value = err.message || 'Impossible d’annuler cette réservation.'
  } finally {
    isCancelling.value = false
  }
}
</script>

<template>
  <div class="profile-page">
    <h1 class="profile-edit-title">Mon compte</h1>

    <div class="admin-member-edit-grid">
      <!-- Colonne gauche : Informations personnelles -->
      <section class="admin-member-form-col">
        <BaseCard class="profile-card">
          <h2 class="profile-section-title">Mes coordonnées</h2>

          <form class="admin-member-form" @submit.prevent="handleSaveProfile">
            <BaseInput
              id="profile-lastname"
              v-model="profileForm.lastName"
              label="Nom"
              required
            />
            <BaseInput
              id="profile-firstname"
              v-model="profileForm.firstName"
              label="Prénom"
              required
            />
            <BaseInput
              id="profile-email"
              v-model="profileForm.email"
              type="email"
              label="Email"
              required
            />
            <BaseInput
              id="profile-phone"
              v-model="profileForm.phone"
              type="tel"
              label="Téléphone"
            />
            <BaseInput id="profile-address" v-model="profileForm.address" label="Adresse" />

            <div class="edit-cp-city">
              <BaseInput id="profile-cp" v-model="profileForm.postalCode" label="CP" />
              <BaseInput id="profile-city" v-model="profileForm.city" label="Ville" />
            </div>

            <BaseInput
              id="profile-birthdate"
              v-model="profileForm.birthDate"
              type="date"
              label="Date de naissance"
            />

            <BaseInput
              id="profile-password"
              v-model="profileForm.password"
              type="password"
              label="Nouveau mot de passe (optionnel, 8 caractères min.)"
            />

            <div v-if="profileError" class="alert-box alert-danger" role="alert">
              {{ profileError }}
            </div>
            <div v-if="profileFeedback" class="alert-box alert-success" role="status">
              {{ profileFeedback }}
            </div>

            <div class="admin-member-form-actions">
              <BaseButton type="submit" variant="accent" :disabled="authStore.loading">
                {{ authStore.loading ? 'Enregistrement...' : 'Enregistrer mes modifications' }}
              </BaseButton>
            </div>
          </form>
        </BaseCard>
      </section>

      <!-- Colonne droite : Carnets + Prochaines sorties + Historique -->
      <section class="admin-member-trips-col">
        <!-- Bloc 1 : Mes carnets et cartes (cardsStore) -->
        <BaseCard class="profile-card">
          <h2 class="profile-section-title">
            <CreditCard :size="18" />
            <span>Mes carnets de cartes</span>
          </h2>

          <div v-if="cardsStore.error" class="alert-box alert-danger" role="alert">
            {{ cardsStore.error }}
          </div>

          <p v-else-if="cardsStore.loading && cardsStore.myCards.length === 0" class="profile-empty-text">
            Chargement de vos cartes...
          </p>

          <template v-else>
            <div class="trips-list">
              <div class="trip-row">
                <span class="trip-pill trip-pill-card">
                  {{ cardsStore.mySummary.availableMemberCards }} carte(s) membre dispo
                </span>
                <span class="trip-pill trip-pill-boat">
                  {{ cardsStore.mySummary.availableGuestCards }} carte(s) invité dispo
                </span>
                <span class="trip-pill trip-pill-no-boat">
                  {{ cardsStore.mySummary.usedCards }} utilisée(s)
                </span>
              </div>
            </div>

            <div v-if="cardsStore.myPacks.length > 0" class="trips-list">
              <div
                v-for="pack in cardsStore.myPacks"
                :key="pack.packId"
                class="account-pack-group"
              >
                <p class="account-pack-title">
                  <strong>{{ pack.packId }}</strong>
                  <span v-if="pack.size"> — Lot de {{ pack.size }}</span>
                  <span>
                    ({{ pack.availableMemberCount }} membre, {{ pack.availableGuestCount }} invité
                    restante(s))
                  </span>
                </p>

                <div
                  v-for="card in pack.cards"
                  :key="card._id"
                  :class="['trip-row', { 'is-history': card.status !== 'available' }]"
                >
                  <span class="trip-date">N° {{ card.cardNumber }}</span>

                  <span
                    :class="[
                      'trip-pill',
                      card.cardType === 'guest' ? 'trip-pill-boat' : 'trip-pill-card',
                    ]"
                  >
                    {{ card.cardType === 'guest' ? 'Invité' : 'Membre' }}
                  </span>

                  <span class="trip-pill trip-pill-no-boat">
                    {{ formatCardStatus(card.status) }}
                  </span>

                  <button
                    v-if="card.status === 'available'"
                    type="button"
                    class="trip-pill trip-pill-print"
                    @click="copyCardNumber(card.cardNumber)"
                  >
                    <Check v-if="copiedCardNumber === card.cardNumber" :size="14" />
                    <Copy v-else :size="14" />
                    <span>{{ copiedCardNumber === card.cardNumber ? 'Copié' : 'Copier' }}</span>
                  </button>
                </div>
              </div>
            </div>

            <p v-else class="profile-empty-text">
              Vous n'avez aucun carnet de cartes enregistré pour le moment.
            </p>
          </template>
        </BaseCard>

        <!-- Bloc 2 : Prochaines sorties (bookingStore) -->
        <BaseCard class="profile-card">
          <h2 class="profile-section-title">
            <Calendar :size="18" />
            <span>Mes prochaines sorties</span>
          </h2>

          <div v-if="bookingStore.error" class="alert-box alert-danger" role="alert">
            {{ bookingStore.error }}
          </div>

          <p
            v-else-if="bookingStore.loading && upcomingTrips.length === 0"
            class="profile-empty-text"
          >
            Chargement de vos réservations...
          </p>

          <div v-else-if="upcomingTrips.length > 0" class="trips-list">
            <div v-for="trip in upcomingTrips" :key="trip._id" class="trip-row">
              <span class="trip-date">
                {{ formatDateFR(trip.bookingDate) }}
                <template v-if="trip.isGuest"> ({{ trip.displayName }})</template>
              </span>

              <span
                :class="['trip-pill', trip.boatLabel ? 'trip-pill-boat' : 'trip-pill-no-boat']"
              >
                {{ trip.boatLabel || 'Pas de bateau club' }}
              </span>

              <span v-if="trip.status === 'pending_payment'" class="trip-pill trip-pill-no-boat">
                Paiement en attente
              </span>

              <button
                v-if="trip.passType === 'daily' && trip.status === 'confirmed'"
                type="button"
                class="trip-pill trip-pill-print"
                @click="handlePrintCard"
              >
                Imprimer la carte
              </button>
              <span v-else-if="trip.cardNumber" class="trip-pill trip-pill-card">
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

          <p v-else class="profile-empty-text">Aucune sortie prévue pour le moment.</p>
        </BaseCard>

        <!-- Bloc 3 : Historique -->
        <BaseCard class="profile-card">
          <h2 class="profile-section-title">Historique de mes sorties</h2>

          <div v-if="pastTrips.length > 0" class="trips-list">
            <div v-for="trip in pastTrips" :key="trip._id" class="trip-row is-history">
              <span class="trip-date">
                {{ formatDateFR(trip.bookingDate) }}
                <template v-if="trip.isGuest"> ({{ trip.displayName }})</template>
                <template v-if="trip.status === 'cancelled'"> — Annulée</template>
              </span>

              <span
                :class="['trip-pill', trip.boatLabel ? 'trip-pill-boat' : 'trip-pill-no-boat']"
              >
                {{ trip.boatLabel || 'Pas de bateau club' }}
              </span>

              <span class="trip-pill trip-pill-card">
                {{ trip.cardNumber ? `Carte n°${trip.cardNumber}` : 'Carte journalière' }}
              </span>
            </div>
          </div>

          <p v-else class="profile-empty-text">Aucune sortie passée enregistrée.</p>
        </BaseCard>
      </section>
    </div>

    <!-- Modale : Confirmation d'annulation -->
    <BaseModal
      :is-open="tripToCancel !== null"
      title="Annuler cette réservation ?"
      @close="closeCancelModal"
    >
      <p v-if="tripToCancel" class="cancel-confirm-text">
        Confirmez-vous l'annulation de la sortie du
        <strong>{{ formatDateFR(tripToCancel.bookingDate) }}</strong>
        <template v-if="tripToCancel.boatLabel"> ({{ tripToCancel.boatLabel }})</template> ?
        <template v-if="tripToCancel.cardNumber">
          Votre carte n°<strong>{{ tripToCancel.cardNumber }}</strong> sera recréditée.
        </template>
        <template v-if="!tripToCancel.isGuest">
          Si vous aviez inscrit un invité à cette date, sa réservation sera également annulée et sa
          carte recréditée.
        </template>
      </p>

      <div v-if="cancelError" class="alert-box alert-danger" role="alert">
        {{ cancelError }}
      </div>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" :disabled="isCancelling" @click="closeCancelModal">
            Conserver
          </BaseButton>
          <button
            type="button"
            class="btn-flow btn-flow-cancel"
            :disabled="isCancelling"
            @click="confirmCancelTrip"
          >
            {{ isCancelling ? 'Annulation...' : "Confirmer l'annulation" }}
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
