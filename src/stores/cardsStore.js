import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/services/api'
import { useMembersStore } from './membersStore'

const EMPTY_SUMMARY = () => ({
  availableMemberCards: 0,
  availableGuestCards: 0,
  usedCards: 0,
  totalCards: 0,
})

export const useCardsStore = defineStore('cards', () => {
  const myCards = ref([])
  const mySummary = ref(EMPTY_SUMMARY())
  const adminCards = ref([])
  const loading = ref(false)
  const error = ref(null)

  const availableMemberCards = computed(() =>
    myCards.value.filter((c) => c.status === 'available' && c.cardType === 'member'),
  )

  const availableGuestCards = computed(() =>
    myCards.value.filter((c) => c.status === 'available' && c.cardType === 'guest'),
  )

  // Regroupe les cartes du membre par carnet pour un affichage structuré dans "Mon compte"
  const myPacks = computed(() => {
    const groups = new Map()

    for (const card of myCards.value) {
      const packId = card.pack?.packId || 'hors-carnet'
      if (!groups.has(packId)) {
        groups.set(packId, {
          packId,
          size: card.pack?.size || null,
          purchasedAt: card.pack?.purchasedAt || card.createdAt,
          cards: [],
          availableMemberCount: 0,
          availableGuestCount: 0,
        })
      }

      const group = groups.get(packId)
      group.cards.push(card)

      if (card.status === 'available') {
        if (card.cardType === 'member') group.availableMemberCount += 1
        if (card.cardType === 'guest') group.availableGuestCount += 1
      }
    }

    return Array.from(groups.values())
  })

  // --- Actions membre connecté ---
  async function fetchMyCards() {
    loading.value = true
    error.value = null
    try {
      const data = await api.get('/cards/me')
      mySummary.value = data.summary
      myCards.value = data.cards
      return data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function checkCardNumber(cardNumber) {
    error.value = null
    try {
      return await api.get(`/cards/check/${encodeURIComponent(cardNumber.trim())}`)
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  // --- Actions admin ---
  async function fetchAllCards(filters = {}) {
    loading.value = true
    error.value = null
    try {
      const data = await api.get('/cards', { params: filters })
      adminCards.value = data
      return data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function assignCardPack({ userId, packSize, prefix = '' }) {
    loading.value = true
    error.value = null
    try {
      const result = await api.post('/cards/packs', {
        userId,
        packSize: Number(packSize),
        prefix,
      })

      // Resynchronise automatiquement la liste et la fiche membre si ouvertes côté admin
      const membersStore = useMembersStore()
      const syncTasks = []
      if (membersStore.selectedMemberDetail?.member?.id === userId) {
        syncTasks.push(membersStore.fetchMemberById(userId))
      }
      if (membersStore.members.length > 0) {
        syncTasks.push(membersStore.fetchMembers(membersStore.lastFilters))
      }
      await Promise.allSettled(syncTasks)

      return result
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateCardStatus(cardId, status) {
    error.value = null
    try {
      const updated = await api.patch(`/cards/${cardId}`, { status })

      const adminIdx = adminCards.value.findIndex((c) => c._id === cardId)
      if (adminIdx !== -1) {
        adminCards.value[adminIdx] = {
          ...adminCards.value[adminIdx],
          status: updated.status,
          usedAt: updated.usedAt,
        }
      }

      const membersStore = useMembersStore()
      const openedMemberId = membersStore.selectedMemberDetail?.member?.id
      const belongsToOpenedMember = membersStore.selectedMemberDetail?.cards?.some(
        (c) => c._id === cardId,
      )

      const syncTasks = []
      if (openedMemberId && belongsToOpenedMember) {
        syncTasks.push(membersStore.fetchMemberById(openedMemberId))
      }
      if (membersStore.members.length > 0) {
        syncTasks.push(membersStore.fetchMembers(membersStore.lastFilters))
      }
      await Promise.allSettled(syncTasks)

      return updated
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  function clearCards() {
    myCards.value = []
    mySummary.value = EMPTY_SUMMARY()
    adminCards.value = []
    error.value = null
  }

  return {
    myCards,
    mySummary,
    adminCards,
    loading,
    error,
    availableMemberCards,
    availableGuestCards,
    myPacks,
    fetchMyCards,
    checkCardNumber,
    fetchAllCards,
    assignCardPack,
    updateCardStatus,
    clearCards,
  }
})
