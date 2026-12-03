<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { useAdminMembersStore } from '@/stores/adminMembersStore'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const route = useRoute()
const router = useRouter()
const membersStore = useAdminMembersStore()

const isCreateMode = computed(() => route.params.id === 'nouveau')
const currentMember = computed(() =>
  isCreateMode.value ? null : membersStore.getMemberById(route.params.id),
)

const form = ref({
  lastName: '',
  firstName: '',
  email: '',
  phone: '',
  address: '',
  postalCode: '',
  city: '',
  birthDate: '',
})

const feedbackMessage = ref('')
const errorMessage = ref('')
const isDeleteModalOpen = ref(false)
const tripToCancel = ref(null)

function loadForm() {
  feedbackMessage.value = ''
  errorMessage.value = ''

  if (isCreateMode.value || !currentMember.value) {
    form.value = {
      lastName: '',
      firstName: '',
      email: '',
      phone: '',
      address: '',
      postalCode: '',
      city: '',
      birthDate: '',
    }
    return
  }

  const m = currentMember.value
  form.value = {
    lastName: m.lastName,
    firstName: m.firstName,
    email: m.email,
    phone: m.phone,
    address: m.address,
    postalCode: m.postalCode,
    city: m.city,
    birthDate: m.birthDate,
  }
}

watch([() => route.params.id, isCreateMode], loadForm, { immediate: true })

function handleSubmit() {
  feedbackMessage.value = ''
  errorMessage.value = ''

  if (!form.value.lastName.trim() || !form.value.firstName.trim() || !form.value.email.trim()) {
    errorMessage.value = 'Le nom, le prénom et l\'email sont obligatoires.'
    return
  }

  if (isCreateMode.value) {
    membersStore.addMember({ ...form.value })
    router.push({ name: 'admin-members' })
    return
  }

  membersStore.updateMember(route.params.id, { ...form.value })
  feedbackMessage.value = 'Les informations du membre ont bien été mises à jour.'
}

function handleDeleteMember() {
  if (!currentMember.value) return
  membersStore.deleteMember(currentMember.value.id)
  isDeleteModalOpen.value = false
  router.push({ name: 'admin-members' })
}

function handlePrintCard() {
  window.print()
}

function confirmCancelTrip() {
  if (!currentMember.value || !tripToCancel.value) return
  membersStore.cancelMemberTrip(currentMember.value.id, tripToCancel.value.id)
  tripToCancel.value = null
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

    <div v-if="!isCreateMode && !currentMember" class="alert-box alert-danger">
      Membre introuvable.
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
            <button type="submit" class="btn-admin-pill btn-admin-green">
              {{ isCreateMode ? 'Créer' : 'Modifier' }}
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

      <!-- Colonne droite : Prochaines sorties & Historique (en mode édition uniquement) -->
      <section v-if="!isCreateMode && currentMember" class="admin-member-trips-col">
        <BaseCard class="profile-card">
          <h2 class="profile-section-title">Prochaines sorties</h2>

          <div v-if="currentMember.upcomingTrips.length > 0" class="trips-list">
            <div
              v-for="trip in currentMember.upcomingTrips"
              :key="trip.id"
              class="trip-row admin-trip-row"
            >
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
                @click="tripToCancel = trip"
              >
                Annuler
              </button>
            </div>
          </div>

          <p v-else class="profile-empty-text">Aucune sortie prévue.</p>
        </BaseCard>

        <BaseCard class="profile-card">
          <h2 class="profile-section-title">Historique</h2>

          <div v-if="currentMember.pastTrips.length > 0" class="trips-list">
            <div
              v-for="trip in currentMember.pastTrips"
              :key="trip.id"
              class="trip-row is-history admin-trip-row"
            >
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
      </section>
    </div>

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
        Confirmez-vous l'annulation de la sortie du <strong>{{ tripToCancel.date }}</strong>
        <template v-if="tripToCancel.boat"> ({{ tripToCancel.boat }})</template> ?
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
  </div>
</template>
