<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import { useMemberStore } from '@/stores/membersStore'
import BaseInput from '@/components/common/BaseInput.vue'

const router = useRouter()
const memberStore = useMemberStore()

// Copie locale pour permettre d'annuler sans modifier le store
const infoForm = ref({ ...memberStore.profile })
const infoMessage = ref('')
const infoError = ref('')

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const passwordMessage = ref('')
const passwordError = ref('')

function handleSaveInfo() {
  infoMessage.value = ''
  infoError.value = ''

  if (!infoForm.value.lastName.trim() || !infoForm.value.firstName.trim() || !infoForm.value.email.trim()) {
    infoError.value = 'Le nom, le prénom et l\'email sont obligatoires.'
    return
  }

  memberStore.updateProfile(infoForm.value)
  infoMessage.value = 'Vos informations ont bien été mises à jour.'
}

function handleCancelInfo() {
  infoForm.value = { ...memberStore.profile }
  router.push({ name: 'profile' })
}

function handleSavePassword() {
  passwordMessage.value = ''
  passwordError.value = ''

  if (
    !passwordForm.value.currentPassword ||
    !passwordForm.value.newPassword ||
    !passwordForm.value.confirmPassword
  ) {
    passwordError.value = 'Veuillez remplir tous les champs de mot de passe.'
    return
  }

  if (passwordForm.value.newPassword.length < 8) {
    passwordError.value = 'Le nouveau mot de passe doit contenir au moins 8 caractères.'
    return
  }

  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordError.value = 'La confirmation ne correspond pas au nouveau mot de passe.'
    return
  }

  // TEMPORAIRE : appel API de mise à jour du mot de passe à brancher ultérieurement
  passwordForm.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  }
  passwordMessage.value = 'Votre mot de passe a bien été modifié.'
}

function handleCancelPassword() {
  passwordForm.value = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  }
  passwordMessage.value = ''
  passwordError.value = ''
}
</script>

<template>
  <div class="profile-edit-page">
    <div class="profile-edit-back">
      <button type="button" class="text-link-btn back-inline-btn" @click="router.push({ name: 'profile' })">
        <ArrowLeft :size="16" />
        <span>Retour à mon compte</span>
      </button>
    </div>

    <!-- Section 1 : Mes informations -->
    <section class="profile-edit-section">
      <h1 class="profile-edit-title">Mes informations</h1>

      <form class="profile-edit-form" @submit.prevent="handleSaveInfo">
        <div class="edit-grid-two">
          <BaseInput
            id="profile-lastname"
            v-model="infoForm.lastName"
            label="Nom"
            required
          />
          <BaseInput
            id="profile-firstname"
            v-model="infoForm.firstName"
            label="Prénom"
            required
          />

          <BaseInput
            id="profile-email"
            v-model="infoForm.email"
            type="email"
            label="Email"
            required
          />
          <BaseInput
            id="profile-phone"
            v-model="infoForm.phone"
            type="tel"
            label="Téléphone"
          />

          <BaseInput
            id="profile-address"
            v-model="infoForm.address"
            label="Adresse"
          />

          <div class="edit-cp-city">
            <BaseInput
              id="profile-cp"
              v-model="infoForm.postalCode"
              label="CP"
            />
            <BaseInput
              id="profile-city"
              v-model="infoForm.city"
              label="Ville"
            />
          </div>

          <BaseInput
            id="profile-birthdate"
            v-model="infoForm.birthDate"
            type="date"
            label="Date de naissance"
          />
        </div>

        <div v-if="infoError" class="alert-box alert-danger" role="alert">
          {{ infoError }}
        </div>
        <div v-if="infoMessage" class="alert-box alert-success" role="status">
          {{ infoMessage }}
        </div>

        <div class="edit-actions">
          <button type="submit" class="btn-account btn-account-green">Modifier</button>
          <button type="button" class="btn-account btn-account-cancel" @click="handleCancelInfo">
            Annuler
          </button>
        </div>
      </form>
    </section>

    <!-- Section 2 : Modifier mon mot de passe -->
    <section class="profile-edit-section">
      <h2 class="profile-edit-title">Modifier mon mot de passe</h2>

      <form class="profile-edit-form" @submit.prevent="handleSavePassword">
        <div class="edit-grid-two">
          <BaseInput
            id="current-password"
            v-model="passwordForm.currentPassword"
            type="password"
            label="Ancien mot de passe"
            required
          />
          <div class="edit-grid-spacer" />

          <BaseInput
            id="new-password"
            v-model="passwordForm.newPassword"
            type="password"
            label="Nouveau mot de passe"
            required
          />
          <BaseInput
            id="confirm-password"
            v-model="passwordForm.confirmPassword"
            type="password"
            label="Confirmer le mot de passe"
            required
          />
        </div>

        <div v-if="passwordError" class="alert-box alert-danger" role="alert">
          {{ passwordError }}
        </div>
        <div v-if="passwordMessage" class="alert-box alert-success" role="status">
          {{ passwordMessage }}
        </div>

        <div class="edit-actions">
          <button type="submit" class="btn-account btn-account-green">Enregistrer</button>
          <button type="button" class="btn-account btn-account-cancel" @click="handleCancelPassword">
            Annuler
          </button>
        </div>
      </form>
    </section>
  </div>
</template>
