<script setup>
import { ref } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'

const settingsStore = useSettingsStore()

const paramsForm = ref({ ...settingsStore.generalSettings })
const paramsMessage = ref('')
const paramsError = ref('')

function handleSaveParams() {
  paramsMessage.value = ''
  paramsError.value = ''

  if (paramsForm.value.maxCapacity < 1 || paramsForm.value.maxSimultaneousBookings < 1) {
    paramsError.value =
      'La jauge maximale et le nombre de réservations doivent être supérieurs à 0.'
    return
  }

  settingsStore.updateGeneralSettings({ ...paramsForm.value })
  paramsMessage.value = 'Les tarifs et règles de réservation ont bien été enregistrés.'
}
</script>

<template>
  <div class="admin-settings-page">
    <section class="settings-section">
      <h1 class="settings-heading">Tarifs & règles du réservoir</h1>

      <form class="general-settings-form" @submit.prevent="handleSaveParams">
        <div class="settings-param-row">
          <label for="param-card-no-boat" class="settings-param-label">Carte sans bateau</label>
          <div class="settings-param-control">
            <input
              id="param-card-no-boat"
              v-model.number="paramsForm.cardWithoutBoatPrice"
              type="number"
              min="0"
              step="1"
              class="settings-pill-input is-short"
            />
            <span class="settings-param-unit">€</span>
          </div>
        </div>

        <div class="settings-param-row">
          <label for="param-card-boat" class="settings-param-label">Carte avec bateau</label>
          <div class="settings-param-control">
            <input
              id="param-card-boat"
              v-model.number="paramsForm.cardWithBoatPrice"
              type="number"
              min="0"
              step="1"
              class="settings-pill-input is-short"
            />
            <span class="settings-param-unit">€</span>
          </div>
        </div>

        <div class="settings-param-row">
          <label for="param-pack-price" class="settings-param-label">Carnet</label>
          <div class="settings-param-control">
            <input
              id="param-pack-price"
              v-model.number="paramsForm.packPrice"
              type="number"
              min="0"
              step="1"
              class="settings-pill-input is-short"
            />
            <span class="settings-param-unit">€</span>
          </div>
        </div>

        <div class="settings-param-row">
          <label for="param-max-capacity" class="settings-param-label">Jauge maximale</label>
          <div class="settings-param-control">
            <input
              id="param-max-capacity"
              v-model.number="paramsForm.maxCapacity"
              type="number"
              min="1"
              step="1"
              class="settings-pill-input is-short"
            />
            <span class="settings-param-unit">pêcheurs</span>
          </div>
        </div>

        <div class="settings-param-row">
          <label for="param-simultaneous" class="settings-param-label">
            Nombre de réservations simultanées
          </label>
          <div class="settings-param-control">
            <input
              id="param-simultaneous"
              v-model.number="paramsForm.maxSimultaneousBookings"
              type="number"
              min="1"
              step="1"
              class="settings-pill-input is-short"
            />
            <span class="settings-param-unit" />
          </div>
        </div>

        <div v-if="paramsError" class="alert-box alert-danger" role="alert">
          {{ paramsError }}
        </div>
        <div v-if="paramsMessage" class="alert-box alert-success" role="status">
          {{ paramsMessage }}
        </div>

        <div class="settings-save-row">
          <button type="submit" class="btn-admin-create">Enregistrer</button>
        </div>
      </form>
    </section>
  </div>
</template>
