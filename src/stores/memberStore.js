import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useMemberStore = defineStore('member', () => {
  const profile = ref({
    lastName: 'Dupont',
    firstName: 'Jean',
    email: 'jean.dupont@mail.fr',
    phone: '06 00 00 00 00',
    address: '10 rue des cerisiers',
    postalCode: '72000',
    city: 'Le Mans',
    birthDate: '1970-01-01',
  })

  // Lot de cartes simulé (cartes membre + carte invité issue d'un lot de 10)
  const cards = ref([
    { number: '2012541', type: 'member', pack: 'Lot de 10', status: 'available', usedDate: null },
    { number: '2012542', type: 'member', pack: 'Lot de 10', status: 'available', usedDate: null },
    { number: '2012543', type: 'member', pack: 'Lot de 10', status: 'available', usedDate: null },
    { number: '2012544', type: 'member', pack: 'Lot de 10', status: 'available', usedDate: null },
    { number: '2012599', type: 'guest', pack: 'Lot de 10 (Invité)', status: 'available', usedDate: null },
    { number: '2012545', type: 'member', pack: 'Lot de 10', status: 'used', usedDate: '10/01/2027' },
    { number: '2545658', type: 'member', pack: 'Lot de 10', status: 'used', usedDate: '15/12/2026' },
    { number: '2544789', type: 'member', pack: 'Lot de 10', status: 'used', usedDate: '08/12/2026' },
  ])

  const upcomingTrips = ref([
    {
      id: 1,
      date: '03/01/2027',
      boat: null,
      passType: 'daily',
      cardNumber: null,
    },
    {
      id: 2,
      date: '10/01/2027',
      boat: 'Bateau n°3',
      passType: 'pack',
      cardNumber: '2012545',
    },
  ])

  const pastTrips = ref([
    {
      id: 101,
      date: '15/12/2026',
      boat: null,
      passType: 'pack',
      cardNumber: '2545658',
    },
    {
      id: 102,
      date: '08/12/2026',
      boat: 'Bateau n°5',
      passType: 'pack',
      cardNumber: '2544789',
    },
  ])

  const remainingMemberCardsCount = computed(
    () => cards.value.filter((c) => c.type === 'member' && c.status === 'available').length,
  )

  const remainingGuestCardsCount = computed(
    () => cards.value.filter((c) => c.type === 'guest' && c.status === 'available').length,
  )

  function updateProfile(updatedFields) {
    profile.value = {
      ...profile.value,
      ...updatedFields,
    }
  }

  function cancelUpcomingTrip(tripId) {
    const index = upcomingTrips.value.findIndex((trip) => trip.id === tripId)
    if (index === -1) return

    const [cancelledTrip] = upcomingTrips.value.splice(index, 1)

    // Si la sortie utilisait une carte d'un lot, on la remet disponible
    if (cancelledTrip.cardNumber) {
      const card = cards.value.find((c) => c.number === cancelledTrip.cardNumber)
      if (card) {
        card.status = 'available'
        card.usedDate = null
      }
    }
  }

  return {
    profile,
    cards,
    upcomingTrips,
    pastTrips,
    remainingMemberCardsCount,
    remainingGuestCardsCount,
    updateProfile,
    cancelUpcomingTrip,
  }
})
