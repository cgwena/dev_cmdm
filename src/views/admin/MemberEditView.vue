<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Plus, CreditCard } from 'lucide-vue-next'
import { useMembersStore } from '@/stores/membersStore'
import { useCardsStore } from '@/stores/cardsStore'
import { useBookingStore } from '@/stores/bookingStore'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const route = useRoute()
const router = useRouter()
const membersStore = useMembersStore()
const cardsStore = useCardsStore()
const bookingStore = useBookingStore()

const isCreateMode = computed(() => route.params.id === 'nouveau')
const detail = computed(() => (isCreateMode.value ? null : membersStore.selectedMemberDetail))
const currentMember = computed(() => detail.value?.member || null)
const cardSummary = computed(
  () =>
    detail.value?.cardSummary || {
      availableMemberCards: 0,
      availableGuestCards: 0,
      usedCards: 0,
    },
)
const memberCards = computed(() => detail.value?.cards || [])

const form = ref({
  lastName: '',
  firstName: '',
  email: '',
  password: '',
  phone: '',
  address: '',
  postalCode: '',
  city: '',
  birthDate: '',
})

const feedbackMessage = ref('')
const errorMessage = ref('')
const isSubmitting = ref(false)

const isDeleteModalOpen = ref(false)
const tripToCancel = ref(null)

// État de la section & modale Carnets (cardsStore)
const isPackModalOpen = ref(false)
const packForm = ref({
  packSize: 10,
  prefix: '',
})
const cardsFeedback = ref('')
const cardsError = ref('')
const updatingCardId = ref(null)

function getMemberId() {
  return currentMember.value?._id || currentMember.value?.id || route.params.id
}

function getTodayISO() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatDateFR(isoDate) {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

function resetForm() {
  form.value = {
    lastName: '',
    firstName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    postalCode: '',
    city: '',
    birthDate: '',
  }
}

function fillFormFromMember(m) {
  form.value = {
    lastName: m.lastName || '',
    firstName: m.firstName || '',
    email: m.email || '',
    password: '',
    phone: m.phone || '',
    address: m.address?.street || '',
    postalCode: m.address?.postalCode || '',
    city: m.address?.city || '',
    birthDate: m.birthDate ? String(m.birthDate).slice(0, 10) : '',
  }
}

async function loadMemberPage(id) {
  feedbackMessage.value = ''
  errorMessage.value = ''
  cardsFeedback.value = ''
  cardsError.value = ''

  if (id === 'nouveau') {
    membersStore.clearSelectedMember()
    resetForm()
    return
  }

  try {
    const data = await membersStore.fetchMemberById(id)
    if (data?.member) {
      fillFormFromMember(data.member)
    }
  } catch (err) {
    membersStore.clearSelectedMember()
    errorMessage.value = err.message || 'Membre introuvable.'
  }
}

watch(
  () => route.params.id,
  (newId) => {
    if (newId) loadMemberPage(newId)
  },
  { immediate: true },
)

onUnmounted(() => {
  membersStore.clearSelectedMember()
})

// Regroupement des cartes par carnet pour une lecture claire
const groupedPacks = computed(() => {
  const groups = new Map()

  for (const card of memberCards.value) {
    const packId = card.pack?.packId || 'Hors carnet'
    if (!groups.has(packId)) {
      groups.set(packId, {
        packId,
        size: card.pack?.size || null,
        purchasedAt: card.pack?.purchasedAt || card.createdAt,
        cards: [],
      })
    }
    groups.get(packId).cards.push(card)
  }

  return Array.from(groups.values())
})

// Séparation Prochaines sorties / Historique depuis les réservations Mongoose
const upcomingTrips = computed(() => {
  const today = getTodayISO()
  return (detail.value?.reservations || [])
    .filter((r) => r.bookingDate >= today && r.status !== 'cancelled')
    .sort((a, b) => a.bookingDate.localeCompare(b.bookingDate))
})

const pastTrips = computed(() => {
  const today = getTodayISO()
  return (detail.value?.reservations || [])
    .filter((r) => r.bookingDate < today || r.status === 'cancelled')
    .sort((a, b) => b.bookingDate.localeCompare(a.bookingDate))
})

async function handleSubmit() {
  feedbackMessage.value = ''
  errorMessage.value = ''

  if (!form.value.lastName.trim() || !form.value.firstName.trim() || !form.value.email.trim()) {
    errorMessage.value = "Le nom, le prénom et l'email sont obligatoires."
    return
  }

  if (isCreateMode.value && form.value.password.length < 8) {
    errorMessage.value = 'Un mot de passe initial d’au moins 8 caractères est obligatoire.'
    return
  }

  if (!isCreateMode.value && form.value.password && form.value.password.length < 8) {
    errorMessage.value = 'Le nouveau mot de passe doit contenir au moins 8 caractères.'
    return
  }

  const payload = {
    lastName: form.value.lastName.trim(),
    firstName: form.value.firstName.trim(),
    email: form.value.email.trim(),
    phone: form.value.phone.trim(),
    birthDate: form.value.birthDate || null,
    address: {
      street: form.value.address.trim(),
      postalCode: form.value.postalCode.trim(),
      city: form.value.city.trim(),
    },
  }

  if (form.value.password) {
    payload.password = form.value.password
  }

  isSubmitting.value = true
  try {
    if (isCreateMode.value) {
      await membersStore.createMember(payload)
      router.push({ name: 'admin-members' })
      return
    }

    await membersStore.updateMember(getMemberId(), payload)
    form.value.password = ''
    feedbackMessage.value = 'Les informations du membre ont bien été mises à jour.'
  } catch (err) {
    errorMessage.value = err.message || 'Erreur lors de l’enregistrement.'
  } finally {
    isSubmitting.value = false
  }
}

async function handleDeleteMember() {
  if (!currentMember.value) return
  errorMessage.value = ''

  try {
    await membersStore.deleteMember(getMemberId())
    isDeleteModalOpen.value = false
    router.push({ name: 'admin-members' })
  } catch (err) {
    isDeleteModalOpen.value = false
    errorMessage.value = err.message || 'Impossible de supprimer ce membre.'
  }
}

function openPackModal() {
  packForm.value = { packSize: 10, prefix: '' }
  cardsError.value = ''
  cardsFeedback.value = ''
  isPackModalOpen.value = true
}

async function handleAssignPack() {
  if (!currentMember.value) return
  cardsError.value = ''
  cardsFeedback.value = ''

  try {
    const memberId = getMemberId()
    const result = await cardsStore.assignCardPack({
      userId: memberId,
      packSize: packForm.value.packSize,
      prefix: packForm.value.prefix.trim(),
    })
    await Promise.allSettled([membersStore.fetchMemberById(memberId)])
    isPackModalOpen.value = false
    cardsFeedback.value = `Carnet ${result.packId} attribué (${result.totalGenerated} cartes générées).`
  } catch (err) {
    cardsError.value = err.message || 'Impossible d’attribuer ce carnet.'
  }
}

async function handleToggleCardStatus(card) {
  if (card.status === 'used') return
  cardsError.value = ''
  cardsFeedback.value = ''
  updatingCardId.value = card._id

  const nextStatus = card.status === 'available' ? 'cancelled' : 'available'

  try {
    await cardsStore.updateCardStatus(card._id, nextStatus)
    await Promise.allSettled([membersStore.fetchMemberById(getMemberId())])
    cardsFeedback.value =
      nextStatus === 'cancelled'
        ? `Carte n°${card.cardNumber} annulée.`
        : `Carte n°${card.cardNumber} réactivée.`
  } catch (err) {
    cardsError.value = err.message || 'Impossible de modifier le statut de cette carte.'
  } finally {
    updatingCardId.value = null
  }
}

function handlePrintCard() {
  window.print()
}

async function confirmCancelTrip() {
  if (!currentMember.value || !tripToCancel.value) return
  errorMessage.value = ''

  try {
    await bookingStore.cancelReservation(tripToCancel.value._id)
    await Promise.allSettled([membersStore.fetchMemberById(getMemberId())])
    tripToCancel.value = null
  } catch (err) {
    tripToCancel.value = null
    errorMessage.value = err.message || 'Impossible d’annuler cette réservation.'
  }
}

function formatCardStatus(status) {
  if (status === 'available') return 'Disponible'
  if (status === 'used') return 'Utilisée'
  return 'Annulée'
}
</script>

<template>
  <div class="admin-member-edit-page">
    <div class="admin-back-row">
      <button
        type="button"
        class="text-link-btn back-inline-btn"
        @click="router.push({ name: 'admin-members' })"
      >
        <ArrowLeft :size="16" />
        <span>Retour à la liste des membres</span>
      </button>
    </div>

    <p v-if="!isCreateMode && membersStore.detailLoading" class="profile-empty-text">
      Chargement de la fiche membre...
    </p>

    <div v-else-if="!isCreateMode && !currentMember" class="alert-box alert-danger">
      {{ errorMessage || 'Membre introuvable.' }}
    </div>

    <div v-else :class="['admin-member-edit-grid', { 'is-single-col': isCreateMode }]">
      <!-- Colonne gauche : formulaire membre -->
      <section class="admin-member-form-col">
        <h1 v-if="isCreateMode" class="profile-edit-title">Créer un nouveau membre</h1>

        <form class="admin-member-form" @submit.prevent="handleSubmit">
          <BaseInput id="admin-member-lastname" v-model="form.lastName" label="Nom" required />
          <BaseInput id="admin-member-firstname" v-model="form.firstName" label="Prénom" required />
          <BaseInput
            id="admin-member-email"
            v-model="form.email"
            type="email"
            label="Email"
            required
          />
          <BaseInput
            id="admin-member-password"
            v-model="form.password"
            type="password"
            :label="
              isCreateMode
                ? 'Mot de passe initial (8 caractères min.)'
                : 'Nouveau mot de passe (optionnel)'
            "
            :required="isCreateMode"
          />
          <BaseInput id="admin-member-phone" v-model="form.phone" type="tel" label="Téléphone" />
          <BaseInput id="admin-member-address" v-model="form.address" label="Adresse" />

          <div class="edit-cp-city">
            <BaseInput id="admin-member-cp" v-model="form.postalCode" label="CP" />
            <BaseInput id="admin-member-city" v-model="form.city" label="Ville" />
          </div>

          <BaseInput
            id="admin-member-birthdate"
            v-model="form.birthDate"
            type="date"
            label="Date de naissance"
          />

          <div v-if="errorMessage" class="alert-box alert-danger" role="alert">
            {{ errorMessage }}
          </div>
          <div v-if="feedbackMessage" class="alert-box alert-success" role="status">
            {{ feedbackMessage }}
          </div>

          <div class="admin-member-form-actions">
            <button
              type="submit"
              class="btn-admin-pill btn-admin-green"
              :disabled="isSubmitting"
            >
              {{ isSubmitting ? 'Enregistrement...' : isCreateMode ? 'Créer' : 'Modifier' }}
            </button>

            <button
              v-if="isCreateMode"
              type="button"
              class="btn-admin-pill btn-admin-coral"
              @click="router.push({ name: 'admin-members' })"
            >
              Annuler
            </button>

            <button
              v-else
              type="button"
              class="btn-admin-pill btn-admin-coral"
              @click="isDeleteModalOpen = true"
            >
              Supprimer
            </button>
          </div>
        </form>
      </section>

      <!-- Colonne droite : Carnets, Prochaines sorties & Historique (en mode édition uniquement) -->
      <section v-if="!isCreateMode && currentMember" class="admin-member-trips-col">
        <!-- Bloc Carnets et cartes (cardsStore) -->
        <BaseCard class="profile-card">
          <div class="admin-cards-header">
            <h2 class="profile-section-title">
              <CreditCard :size="18" />
              <span>Carnets et cartes</span>
            </h2>
            <button type="button" class="btn-admin-pill btn-admin-green" @click="openPackModal">
              <Plus :size="15" />
              <span>Attribuer un carnet</span>
            </button>
          </div>

          <div class="trips-list">
            <div class="trip-row admin-trip-row">
              <span class="trip-pill trip-pill-card">
                {{ cardSummary.availableMemberCards }} carte(s) membre dispo
              </span>
              <span class="trip-pill trip-pill-boat">
                {{ cardSummary.availableGuestCards }} carte(s) invité dispo
              </span>
              <span class="trip-pill trip-pill-no-boat">
                {{ cardSummary.usedCards }} utilisée(s)
              </span>
            </div>
          </div>

          <div v-if="cardsError" class="alert-box alert-danger" role="alert">
            {{ cardsError }}
          </div>
          <div v-if="cardsFeedback" class="alert-box alert-success" role="status">
            {{ cardsFeedback }}
          </div>

          <div v-if="groupedPacks.length > 0" class="trips-list">
            <div v-for="pack in groupedPacks" :key="pack.packId" class="admin-pack-group">
              <p class="admin-pack-title">
                <strong>{{ pack.packId }}</strong>
                <span v-if="pack.size"> — Lot de {{ pack.size }}</span>
              </p>

              <div
                v-for="card in pack.cards"
                :key="card._id"
                :class="['trip-row admin-trip-row', { 'is-history': card.status !== 'available' }]"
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
                  v-if="card.status !== 'used'"
                  type="button"
                  :class="[
                    'trip-pill',
                    card.status === 'available' ? 'trip-pill-cancel' : 'trip-pill-print',
                  ]"
                  :disabled="updatingCardId === card._id"
                  @click="handleToggleCardStatus(card)"
                >
                  {{ card.status === 'available' ? 'Annuler' : 'Réactiver' }}
                </button>
              </div>
            </div>
          </div>

          <p v-else class="profile-empty-text">Aucun carnet attribué à ce membre.</p>
        </BaseCard>

        <!-- Bloc Prochaines sorties -->
        <BaseCard class="profile-card">
          <h2 class="profile-section-title">Prochaines sorties</h2>

          <div v-if="upcomingTrips.length > 0" class="trips-list">
            <div
              v-for="trip in upcomingTrips"
              :key="trip._id"
              class="trip-row admin-trip-row"
            >
              <span class="trip-date">
                {{ formatDateFR(trip.bookingDate) }}
                <template v-if="trip.isGuest"> ({{ trip.displayName }})</template>
              </span>

              <span
                :class="['trip-pill', trip.boatLabel ? 'trip-pill-boat' : 'trip-pill-no-boat']"
              >
                {{ trip.boatLabel || 'Pas de bateau club' }}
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
                @click="tripToCancel = trip"
              >
                Annuler
              </button>
            </div>
          </div>

          <p v-else class="profile-empty-text">Aucune sortie prévue.</p>
        </BaseCard>

        <!-- Bloc Historique -->
        <BaseCard class="profile-card">
          <h2 class="profile-section-title">Historique</h2>

          <div v-if="pastTrips.length > 0" class="trips-list">
            <div
              v-for="trip in pastTrips"
              :key="trip._id"
              class="trip-row is-history admin-trip-row"
            >
              <span class="trip-date">
                {{ formatDateFR(trip.bookingDate) }}
                <template v-if="trip.status === 'cancelled'"> (Annulée)</template>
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

    <!-- Modale : Attribution d'un carnet de cartes -->
    <BaseModal
      :is-open="isPackModalOpen"
      title="Attribuer un carnet de cartes"
      @close="isPackModalOpen = false"
    >
      <form class="admin-member-form" @submit.prevent="handleAssignPack">
        <div class="form-group">
          <label for="pack-size" class="form-label">Taille du carnet</label>
          <select id="pack-size" v-model.number="packForm.packSize" class="form-control">
            <option :value="10">Lot de 10 cartes (+ 1 carte invité)</option>
            <option :value="25">Lot de 25 cartes (+ 2 cartes invité)</option>
          </select>
        </div>

        <BaseInput
          id="pack-prefix"
          v-model="packForm.prefix"
          label="Préfixe des numéros de cartes (optionnel)"
          placeholder="Ex. 30500 (laisser vide pour génération auto)"
        />

        <div v-if="cardsError" class="alert-box alert-danger" role="alert">
          {{ cardsError }}
        </div>
      </form>

      <template #footer>
        <div class="modal-actions">
          <BaseButton
            variant="secondary"
            :disabled="cardsStore.loading"
            @click="isPackModalOpen = false"
          >
            Annuler
          </BaseButton>
          <BaseButton
            variant="accent"
            :disabled="cardsStore.loading"
            @click="handleAssignPack"
          >
            {{ cardsStore.loading ? 'Génération...' : 'Attribuer le carnet' }}
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Modale : Confirmation suppression membre -->
    <BaseModal
      :is-open="isDeleteModalOpen"
      title="Supprimer ce membre ?"
      @close="isDeleteModalOpen = false"
    >
      <p v-if="currentMember" class="cancel-confirm-text">
        Confirmez-vous la suppression définitive de
        <strong>{{ currentMember.lastName }} {{ currentMember.firstName }}</strong> ?
      </p>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="isDeleteModalOpen = false">Annuler</BaseButton>
          <button type="button" class="btn-flow btn-flow-cancel" @click="handleDeleteMember">
            Supprimer
          </button>
        </div>
      </template>
    </BaseModal>

    <!-- Modale : Confirmation annulation sortie -->
    <BaseModal
      :is-open="tripToCancel !== null"
      title="Annuler cette réservation ?"
      @close="tripToCancel = null"
    >
      <p v-if="tripToCancel" class="cancel-confirm-text">
        Confirmez-vous l'annulation de la sortie du
        <strong>{{ formatDateFR(tripToCancel.bookingDate) }}</strong>
        <template v-if="tripToCancel.boatLabel"> ({{ tripToCancel.boatLabel }})</template> ?
      </p>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="tripToCancel = null">Conserver</BaseButton>
          <button
            type="button"
            class="btn-flow btn-flow-cancel"
            :disabled="bookingStore.loading"
            @click="confirmCancelTrip"
          >
            {{ bookingStore.loading ? 'Annulation...' : "Confirmer l'annulation" }}
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
