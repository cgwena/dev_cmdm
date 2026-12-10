<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const infoMessage = ref('')
const isLoading = ref(false)

// TODO (Adhésion) : décommenter et brancher sur les paramètres admin
// const membershipUrl = 'https://www.helloasso.com'

async function handleLogin() {
  if (isLoading.value) return
  errorMessage.value = ''
  infoMessage.value = ''

  const trimmedEmail = email.value.trim()
  if (!trimmedEmail || !password.value) {
    errorMessage.value = 'Veuillez renseigner votre adresse e-mail et votre mot de passe.'
    return
  }

  isLoading.value = true

  try {
    await authStore.login({
      email: trimmedEmail,
      password: password.value,
    })

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    if (redirect.startsWith('/')) {
      await router.push(redirect)
    } else {
      await router.push({ name: authStore.isAdmin ? 'admin-dashboard' : 'calendar' })
    }
  } catch (err) {
    errorMessage.value = err.message || 'Identifiants incorrects. Veuillez réessayer.'
  } finally {
    isLoading.value = false
  }
}

function handleForgotPassword() {
  errorMessage.value = ''
  infoMessage.value =
    'Pour réinitialiser votre mot de passe, contactez un responsable du club ou utilisez le lien de récupération envoyé par e-mail.'
}
</script>

<template>
  <div class="home-page">
    <!-- Bandeau pleine largeur au-dessus -->
    <section class="home-banner">
      <h1 class="home-title">Réservez votre journée au bord de l'eau</h1>
      <p class="home-lead">
        Consultez les disponibilités du plan d'eau en temps réel, réservez votre poste ou une
        barque et gérez vos cartes journalières en quelques clics.
      </p>
    </section>

    <!-- Grille 2 colonnes : Photo à gauche / Connexion à droite -->
    <div class="home-grid">
      <section class="home-photo-box">
        <img src="@/assets/images/reservoir.jpg" alt="Vue du réservoir" class="home-photo" />
      </section>

      <section class="home-auth">
        <BaseCard>
          <form @submit.prevent="handleLogin">
            <BaseInput
              id="login-email"
              v-model="email"
              type="email"
              label="Email"
              placeholder="Saisissez votre email"
              required
            />

            <BaseInput
              id="login-password"
              v-model="password"
              type="password"
              label="Mot de passe"
              placeholder="••••••••"
              required
            />

            <div class="form-row-center">
              <button
                type="button"
                class="text-link-btn"
                @click="handleForgotPassword"
              >
                Mot de passe oublié
              </button>
            </div>

            <div v-if="errorMessage" class="alert-box alert-danger" role="alert">
              {{ errorMessage }}
            </div>

            <div v-if="infoMessage" class="alert-box alert-info" role="status">
              {{ infoMessage }}
            </div>

            <BaseButton
              type="submit"
              variant="accent"
              :full-width="true"
              :disabled="isLoading"
            >
              {{ isLoading ? 'Connexion en cours...' : 'Se connecter' }}
            </BaseButton>
          </form>

          <!-- TODO (Adhésion) : décommenter pour afficher le lien de demande d'adhésion
          <template #footer>
            <p class="auth-footer-note">
              Pas encore membre ?
              <a :href="membershipUrl" target="_blank" rel="noopener noreferrer">
                Faire une demande d'adhésion
              </a>
            </p>
          </template>
          -->
        </BaseCard>
      </section>
    </div>
  </div>
</template>
