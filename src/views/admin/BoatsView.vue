<script setup>
import { ref, onMounted } from 'vue'
import { Pencil, Trash2, X } from 'lucide-vue-next'
import { useSettingsStore } from '@/stores/settingsStore'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const settingsStore = useSettingsStore()

const isBoatFormOpen = ref(false)
const editingBoatId = ref(null)
const boatForm = ref({
  boatNumber: '',
  model: '',
})
const boatError = ref('')
const boatToDelete = ref(null)
const submitting = ref(false)
const togglingBoatId = ref(null)

onMounted(async () => {
  boatError.value = ''
  try {
    await settingsStore.fetchBoats()
  } catch (err) {
    boatError.value = err.message || 'Impossible de charger la liste des bateaux.'
  }
})

function openAddBoatForm() {
  boatError.value = ''
  if (isBoatFormOpen.value && editingBoatId.value === null) {
    isBoatFormOpen.value = false
    return
  }

  editingBoatId.value = null
  const nextNumber =
    settingsStore.boats.length > 0
      ? Math.max(...settingsStore.boats.map((b) => Number(b.boatNumber) || 0)) + 1
      : 1
  boatForm.value = { boatNumber: nextNumber, model: '' }
  isBoatFormOpen.value = true
}

function openEditBoatForm(boat) {
  boatError.value = ''
  editingBoatId.value = boat._id
  boatForm.value = {
    boatNumber: boat.boatNumber,
    model: boat.model,
  }
  isBoatFormOpen.value = true
}

function closeBoatForm() {
  if (submitting.value) return
  isBoatFormOpen.value = false
  editingBoatId.value = null
  boatError.value = ''
}

async function handleSaveBoat() {
  if (submitting.value) return
  boatError.value = ''

  const parsedNumber = Number(boatForm.value.boatNumber)
  if (!boatForm.value.boatNumber || Number.isNaN(parsedNumber) || parsedNumber <= 0) {
    boatError.value = 'Veuillez saisir un numéro de bateau valide.'
    return
  }

  const trimmedModel = boatForm.value.model.trim()
  if (!trimmedModel) {
    boatError.value = 'Veuillez renseigner le modèle du bateau.'
    return
  }

  const duplicate = settingsStore.boats.find(
    (b) => b.boatNumber === parsedNumber && b._id !== editingBoatId.value,
  )
  if (duplicate) {
    boatError.value = `Le Bateau n°${parsedNumber} existe déjà.`
    return
  }

  submitting.value = true
  try {
    const payload = {
      boatNumber: parsedNumber,
      model: trimmedModel,
    }

    if (editingBoatId.value !== null) {
      await settingsStore.updateBoat(editingBoatId.value, payload)
    } else {
      await settingsStore.createBoat(payload)
    }

    isBoatFormOpen.value = false
    editingBoatId.value = null
  } catch (err) {
    boatError.value = err.message || 'Erreur lors de l’enregistrement du bateau.'
  } finally {
    submitting.value = false
  }
}

async function handleToggleAvailability(boat) {
  if (togglingBoatId.value === boat._id) return
  boatError.value = ''
  togglingBoatId.value = boat._id

  try {
    await settingsStore.updateBoat(boat._id, {
      isAvailable: !boat.isAvailable,
    })
  } catch (err) {
    boatError.value = err.message || 'Impossible de modifier la disponibilité de ce bateau.'
  } finally {
    togglingBoatId.value = null
  }
}

async function confirmDeleteBoat() {
  if (!boatToDelete.value || submitting.value) return
  boatError.value = ''
  submitting.value = true

  try {
    const targetId = boatToDelete.value._id
    await settingsStore.deleteBoat(targetId)

    if (editingBoatId.value === targetId) {
      isBoatFormOpen.value = false
      editingBoatId.value = null
    }
    boatToDelete.value = null
  } catch (err) {
    boatError.value = err.message || 'Impossible de supprimer ce bateau.'
  } finally {
    submitting.value = false
  }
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
              v-model.number="boatForm.boatNumber"
              type="number"
              min="1"
              class="settings-pill-input is-short"
              :disabled="submitting"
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
              :disabled="submitting"
              required
            />
          </div>
        </div>

        <div class="boat-inline-actions">
          <button type="submit" class="btn-admin-create" :disabled="submitting">
            {{ submitting ? 'Enregistrement...' : 'Enregistrer' }}
          </button>
          <button
            type="button"
            class="admin-icon-btn"
            aria-label="Fermer le formulaire bateau"
            title="Annuler"
            :disabled="submitting"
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
            <tr v-for="boat in settingsStore.boats" :key="boat._id">
              <td>Bateau n°{{ boat.boatNumber }}</td>
              <td>{{ boat.model }}</td>
              <td class="col-center">
                <button
                  type="button"
                  role="switch"
                  :aria-checked="boat.isAvailable"
                  :aria-label="`Basculer la disponibilité du Bateau n°${boat.boatNumber}`"
                  :title="
                    boat.isAvailable
                      ? 'Disponible (cliquer pour rendre indisponible)'
                      : 'Indisponible (cliquer pour rendre disponible)'
                  "
                  :class="['availability-radio-btn', { 'is-available': boat.isAvailable }]"
                  :disabled="togglingBoatId === boat._id"
                  @click="handleToggleAvailability(boat)"
                />
              </td>
              <td class="col-actions">
                <div class="admin-row-actions">
                  <button
                    type="button"
                    class="admin-icon-btn"
                    :aria-label="`Modifier Bateau n°${boat.boatNumber}`"
                    title="Modifier"
                    @click="openEditBoatForm(boat)"
                  >
                    <Pencil :size="18" />
                  </button>
                  <button
                    type="button"
                    class="admin-icon-btn is-danger"
                    :aria-label="`Supprimer Bateau n°${boat.boatNumber}`"
                    title="Supprimer"
                    @click="boatToDelete = boat"
                  >
                    <Trash2 :size="18" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="!settingsStore.loading && settingsStore.boats.length === 0">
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
      @close="!submitting && (boatToDelete = null)"
    >
      <p v-if="boatToDelete" class="cancel-confirm-text">
        Confirmez-vous la suppression du
        <strong>Bateau n°{{ boatToDelete.boatNumber }}</strong> (Modèle {{ boatToDelete.model }}) ?
      </p>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" :disabled="submitting" @click="boatToDelete = null">
            Annuler
          </BaseButton>
          <button
            type="button"
            class="btn-flow btn-flow-cancel"
            :disabled="submitting"
            @click="confirmDeleteBoat"
          >
            {{ submitting ? 'Suppression...' : 'Supprimer' }}
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
