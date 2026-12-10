<script setup>
import { ref, onMounted } from 'vue'
import { useSettingsStore } from '@/stores/settingsStore'

const settingsStore = useSettingsStore()

const paramsForm = ref({
  cardWithoutBoat: settingsStore.prices.cardWithoutBoat,
  cardWithBoat: settingsStore.prices.cardWithBoat,
  pack10: settingsStore.prices.pack10,
  pack25: settingsStore.prices.pack25,
  maxCapacity: settingsStore.rules.maxCapacity,
  maxSimultaneousBookings: settingsStore.rules.maxSimultaneousBookings,
})

const paramsMessage = ref('')
const paramsError = ref('')

function syncFormFromStore() {
  paramsForm.value = {
    cardWithoutBoat: settingsStore.prices.cardWithoutBoat,
    cardWithBoat: settingsStore.prices.cardWithBoat,
    pack10: settingsStore.prices.pack10,
    pack25: settingsStore.prices.pack25,
    maxCapacity: settingsStore.rules.maxCapacity,
    maxSimultaneousBookings: settingsStore.rules.maxSimultaneousBookings,
  }
}

onMounted(async () => {
  paramsError.value = ''
  try {
    await settingsStore.fetchSettings()
    syncFormFromStore()
  } catch (err) {
    paramsError.value = err.message || 'Impossible de charger les paramètres du réservoir.'
  }
})

async function handleSaveParams() {
  paramsMessage.value = ''
  paramsError.value = ''

  const { cardWithoutBoat, cardWithBoat, pack10, pack25, maxCapacity, maxSimultaneousBookings } =
    paramsForm.value

  if (cardWithoutBoat < 0 || cardWithBoat < 0 || pack10 < 0 || pack25 < 0) {
    paramsError.value = 'Les tarifs ne peuvent pas être négatifs.'
    return
  }

  if (cardWithBoat < cardWithoutBoat) {
    paramsError.value =
      'Le tarif avec bateau doit être supérieur ou égal au tarif sans bateau.'
    return
  }

  if (maxCapacity < 1 || maxSimultaneousBookings < 1) {
    paramsError.value =
      'La jauge maximale et le nombre de réservations doivent être supérieurs à 0.'
    return
  }

  try {
    await settingsStore.updateSettings({
      prices: {
        cardWithoutBoat: Number(cardWithoutBoat),
        cardWithBoat: Number(cardWithBoat),
        pack10: Number(pack10),
        pack25: Number(pack25),
      },
      rules: {
        maxCapacity: Number(maxCapacity),
        maxSimultaneousBookings: Number(maxSimultaneousBookings),
      },
    })

    syncFormFromStore()
    paramsMessage.value = 'Les tarifs et règles de réservation ont bien été enregistrés.'
  } catch (err) {
    paramsError.value = err.message || 'Erreur lors de l’enregistrement des paramètres.'
  }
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
              v-model.number="paramsForm.cardWithoutBoat"
              type="number"
              min="0"
              step="1"
              class="settings-pill-input is-short"
              :disabled="settingsStore.loading"
            />
            <span class="settings-param-unit">€</span>
          </div>
        </div>

        <div class="settings-param-row">
          <label for="param-card-boat" class="settings-param-label">Carte avec bateau</label>
          <div class="settings-param-control">
            <input
              id="param-card-boat"
              v-model.number="paramsForm.cardWithBoat"
              type="number"
              min="0"
              step="1"
              class="settings-pill-input is-short"
              :disabled="settingsStore.loading"
            />
            <span class="settings-param-unit">€</span>
          </div>
        </div>

        <div class="settings-param-row">
          <label for="param-pack-10" class="settings-param-label">Carnet de 10 cartes</label>
          <div class="settings-param-control">
            <input
              id="param-pack-10"
              v-model.number="paramsForm.pack10"
              type="number"
              min="0"
              step="1"
              class="settings-pill-input is-short"
              :disabled="settingsStore.loading"
            />
            <span class="settings-param-unit">€</span>
          </div>
        </div>

        <div class="settings-param-row">
          <label for="param-pack-25" class="settings-param-label">Carnet de 25 cartes</label>
          <div class="settings-param-control">
            <input
              id="param-pack-25"
              v-model.number="paramsForm.pack25"
              type="number"
              min="0"
              step="1"
              class="settings-pill-input is-short"
              :disabled="settingsStore.loading"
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
              :disabled="settingsStore.loading"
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
              :disabled="settingsStore.loading"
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
          <button type="submit" class="btn-admin-create" :disabled="settingsStore.loading">
            {{ settingsStore.loading ? 'Enregistrement...' : 'Enregistrer' }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>
