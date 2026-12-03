<script setup>
import { ref } from 'vue'
import { Pencil, Trash2, X } from 'lucide-vue-next'
import { useSettingsStore } from '@/stores/settingsStore'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const settingsStore = useSettingsStore()

const isBoatFormOpen = ref(false)
const editingBoatId = ref(null)
const boatForm = ref({
  number: '',
  model: '',
})
const boatError = ref('')
const boatToDelete = ref(null)

function openAddBoatForm() {
  boatError.value = ''
  if (isBoatFormOpen.value && editingBoatId.value === null) {
    isBoatFormOpen.value = false
    return
  }

  editingBoatId.value = null
  const nextNumber =
    settingsStore.boats.length > 0
      ? Math.max(...settingsStore.boats.map((b) => b.number)) + 1
      : 1
  boatForm.value = { number: nextNumber, model: '' }
  isBoatFormOpen.value = true
}

function openEditBoatForm(boat) {
  boatError.value = ''
  editingBoatId.value = boat.id
  boatForm.value = {
    number: boat.number,
    model: boat.model,
  }
  isBoatFormOpen.value = true
}

function closeBoatForm() {
  isBoatFormOpen.value = false
  editingBoatId.value = null
  boatError.value = ''
}

function handleSaveBoat() {
  boatError.value = ''

  const parsedNumber = Number(boatForm.value.number)
  if (!boatForm.value.number || Number.isNaN(parsedNumber) || parsedNumber <= 0) {
    boatError.value = 'Veuillez saisir un numéro de bateau valide.'
    return
  }

  if (!boatForm.value.model.trim()) {
    boatError.value = 'Veuillez renseigner le modèle du bateau.'
    return
  }

  const duplicate = settingsStore.boats.find(
    (b) => b.number === parsedNumber && b.id !== editingBoatId.value,
  )
  if (duplicate) {
    boatError.value = `Le Bateau n°${parsedNumber} existe déjà.`
    return
  }

  if (editingBoatId.value !== null) {
    settingsStore.updateBoat(editingBoatId.value, boatForm.value)
  } else {
    settingsStore.addBoat(boatForm.value)
  }

  closeBoatForm()
}

function confirmDeleteBoat() {
  if (!boatToDelete.value) return
  if (editingBoatId.value === boatToDelete.value.id) {
    closeBoatForm()
  }
  settingsStore.deleteBoat(boatToDelete.value.id)
  boatToDelete.value = null
}
</script>

<template>
  <div class="admin-settings-page">
    <section class="settings-section">
      <div class="settings-section-header">
        <h1 class="settings-heading">Bateaux</h1>
        <button type="button" class="btn-admin-create" @click="openAddBoatForm">
          Ajouter un bateau
        </button>
      </div>

      <!-- Formulaire en ligne d'ajout / édition -->
      <form v-if="isBoatFormOpen" class="boat-inline-form" @submit.prevent="handleSaveBoat">
        <div class="boat-inline-fields">
          <div class="boat-field">
            <label for="boat-number" class="boat-field-label">Numéro</label>
            <input
              id="boat-number"
              v-model="boatForm.number"
              type="number"
              min="1"
              class="settings-pill-input is-short"
              required
            />
          </div>

          <div class="boat-field boat-field-model">
            <label for="boat-model" class="boat-field-label">Modèle</label>
            <input
              id="boat-model"
              v-model="boatForm.model"
              type="text"
              class="settings-pill-input is-wide"
              placeholder="Ex. A, B, Fun Yak..."
              required
            />
          </div>
        </div>

        <div class="boat-inline-actions">
          <button type="submit" class="btn-admin-create">Enregistrer</button>
          <button
            type="button"
            class="admin-icon-btn"
            aria-label="Fermer le formulaire bateau"
            title="Annuler"
            @click="closeBoatForm"
          >
            <X :size="18" />
          </button>
        </div>
      </form>

      <div v-if="boatError" class="alert-box alert-danger" role="alert">
        {{ boatError }}
      </div>

      <!-- Tableau de la flotte -->
      <div class="admin-table-wrapper">
        <table class="admin-members-table">
          <thead>
            <tr>
              <th>Bateau</th>
              <th>Modèle</th>
              <th class="col-center">Disponibilité</th>
              <th class="col-actions">Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="boat in settingsStore.boats" :key="boat.id">
              <td>Bateau n°{{ boat.number }}</td>
              <td>{{ boat.model }}</td>
              <td class="col-center">
                <button
                  type="button"
                  role="switch"
                  :aria-checked="boat.available"
                  :aria-label="`Basculer la disponibilité du Bateau n°${boat.number}`"
                  :title="
                    boat.available
                      ? 'Disponible (cliquer pour rendre indisponible)'
                      : 'Indisponible (cliquer pour rendre disponible)'
                  "
                  :class="['availability-radio-btn', { 'is-available': boat.available }]"
                  @click="settingsStore.toggleBoatAvailability(boat.id)"
                />
              </td>
              <td class="col-actions">
                <div class="admin-row-actions">
                  <button
                    type="button"
                    class="admin-icon-btn"
                    :aria-label="`Modifier Bateau n°${boat.number}`"
                    title="Modifier"
                    @click="openEditBoatForm(boat)"
                  >
                    <Pencil :size="18" />
                  </button>
                  <button
                    type="button"
                    class="admin-icon-btn is-danger"
                    :aria-label="`Supprimer Bateau n°${boat.number}`"
                    title="Supprimer"
                    @click="boatToDelete = boat"
                  >
                    <Trash2 :size="18" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="settingsStore.boats.length === 0">
              <td colspan="4" class="admin-table-empty">
                Aucun bateau enregistré pour le moment.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <BaseModal
      :is-open="boatToDelete !== null"
      title="Supprimer ce bateau ?"
      @close="boatToDelete = null"
    >
      <p v-if="boatToDelete" class="cancel-confirm-text">
        Confirmez-vous la suppression du
        <strong>Bateau n°{{ boatToDelete.number }}</strong> (Modèle {{ boatToDelete.model }}) ?
      </p>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="boatToDelete = null">Annuler</BaseButton>
          <button type="button" class="btn-flow btn-flow-cancel" @click="confirmDeleteBoat">
            Supprimer
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
