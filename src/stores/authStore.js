import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api, getStoredToken, setStoredToken, setUnauthorizedHandler } from '@/services/api'
import { useCardsStore } from './cardsStore'
import { useBookingStore } from './bookingStore'


export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(getStoredToken())
  const loading = ref(false)
  const error = ref(null)
  const isInitialized = ref(false)

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const isAdmin = computed(() => user.value?.role === 'admin')
  const fullName = computed(() =>
    user.value ? `${user.value.firstName} ${user.value.lastName}` : '',
  )

  function clearSession() {
    user.value = null
    token.value = null
    setStoredToken(null)
  }

  // Nettoie automatiquement la session si l'API renvoie un 401 (token expiré/invalide)
  setUnauthorizedHandler(() => {
    logout()
  })

  async function initAuth() {
    if (isInitialized.value) return
    if (!token.value) {
      isInitialized.value = true
      return
    }

    loading.value = true
    try {
      const data = await api.get('/auth/me')
      user.value = data.user
    } catch {
      clearSession()
    } finally {
      loading.value = false
      isInitialized.value = true
    }
  }

  async function login({ email, password }) {
    loading.value = true
    error.value = null
    try {
      const data = await api.post('/auth/login', { email, password }, { skipAuth: true })
      token.value = data.token
      user.value = data.user
      setStoredToken(data.token)
      return data.user
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function register(payload) {
    loading.value = true
    error.value = null
    try {
      const data = await api.post('/auth/register', payload, { skipAuth: true })
      token.value = data.token
      user.value = data.user
      setStoredToken(data.token)
      return data.user
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateProfile(payload) {
    loading.value = true
    error.value = null
    try {
      const data = await api.patch('/auth/me', payload)
      user.value = data.user
      return data.user
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  function logout() {
    clearSession()
    error.value = null
    useCardsStore().clearCards()
    useBookingStore().clearBooking()
  }

  return {
    user,
    token,
    loading,
    error,
    isInitialized,
    isAuthenticated,
    isAdmin,
    fullName,
    initAuth,
    login,
    register,
    updateProfile,
    logout,
  }
})
