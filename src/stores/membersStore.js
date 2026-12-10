import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/services/api'

function sortByName(list) {
  return [...list].sort((a, b) => {
    const lastCmp = (a.lastName || '').localeCompare(b.lastName || '', 'fr')
    if (lastCmp !== 0) return lastCmp
    return (a.firstName || '').localeCompare(b.firstName || '', 'fr')
  })
}

export const useMembersStore = defineStore('members', () => {
  const members = ref([])
  const selectedMemberDetail = ref(null)
  const lastFilters = ref({ search: '', role: '' })
  const loading = ref(false)
  const detailLoading = ref(false)
  const error = ref(null)

  const totalMembers = computed(() => members.value.length)
  const adminsCount = computed(() => members.value.filter((m) => m.role === 'admin').length)

  async function fetchMembers({ search = '', role = '' } = {}) {
    loading.value = true
    error.value = null
    lastFilters.value = { search, role }

    try {
      const data = await api.get('/members', {
        params: { search, role },
      })
      members.value = data
      return data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchMemberById(memberId) {
    detailLoading.value = true
    error.value = null

    try {
      const data = await api.get(`/members/${memberId}`)
      selectedMemberDetail.value = data
      return data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      detailLoading.value = false
    }
  }

  async function createMember(payload) {
    error.value = null
    try {
      const created = await api.post('/members', payload)
      const enriched = {
        ...created,
        cardSummary: { availableMemberCards: 0, availableGuestCards: 0 },
        nextTripDate: null,
      }
      members.value = sortByName([...members.value, enriched])
      return enriched
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function updateMember(memberId, payload) {
    error.value = null
    try {
      const updated = await api.patch(`/members/${memberId}`, payload)
      const index = members.value.findIndex((m) => m.id === memberId)

      if (index !== -1) {
        members.value[index] = {
          ...updated,
          cardSummary: members.value[index].cardSummary,
          nextTripDate: members.value[index].nextTripDate ?? null,
        }
        members.value = sortByName(members.value)
      }

      if (selectedMemberDetail.value?.member?.id === memberId) {
        selectedMemberDetail.value = {
          ...selectedMemberDetail.value,
          member: updated,
        }
      }

      return updated
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function deleteMember(memberId) {
    error.value = null
    try {
      await api.delete(`/members/${memberId}`)
      members.value = members.value.filter((m) => m.id !== memberId)

      if (selectedMemberDetail.value?.member?.id === memberId) {
        selectedMemberDetail.value = null
      }
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  function clearSelectedMember() {
    selectedMemberDetail.value = null
  }

  return {
    members,
    selectedMemberDetail,
    lastFilters,
    loading,
    detailLoading,
    error,
    totalMembers,
    adminsCount,
    fetchMembers,
    fetchMemberById,
    createMember,
    updateMember,
    deleteMember,
    clearSelectedMember,
  }
})
