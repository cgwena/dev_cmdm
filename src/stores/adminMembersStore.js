import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAdminMembersStore = defineStore('adminMembers', () => {
  const members = ref([
    {
      id: 1,
      lastName: 'Mercier',
      firstName: 'Alain',
      email: 'amercier@mail.com',
      phone: '06 00 00 00 00',
      address: '10 rue des cerisiers',
      postalCode: '72000',
      city: 'Le Mans',
      birthDate: '1970-01-01',
      upcomingTrips: [
        {
          id: 101,
          date: '11/01/2027',
          boat: null,
          passType: 'daily',
          cardNumber: null,
        },
        {
          id: 102,
          date: '18/01/2027',
          boat: 'Bateau n°3',
          passType: 'pack',
          cardNumber: '2012545',
        },
      ],
      pastTrips: [
        {
          id: 201,
          date: '15/12/2026',
          boat: null,
          passType: 'pack',
          cardNumber: '2545658',
        },
        {
          id: 202,
          date: '08/12/2026',
          boat: 'Bateau n°5',
          passType: 'pack',
          cardNumber: '2544789',
        },
      ],
    },
    {
      id: 2,
      lastName: 'Dupont',
      firstName: 'Jean',
      email: 'jean.dupont@mail.com',
      phone: '06 11 22 33 44',
      address: '24 avenue Nationale',
      postalCode: '72000',
      city: 'Le Mans',
      birthDate: '1975-05-14',
      upcomingTrips: [],
      pastTrips: [
        {
          id: 203,
          date: '02/12/2026',
          boat: 'Bateau n°1',
          passType: 'pack',
          cardNumber: '2544102',
        },
      ],
    },
    {
      id: 3,
      lastName: 'Lambert',
      firstName: 'Paul',
      email: 'p.lambert@mail.fr',
      phone: '06 22 33 44 55',
      address: '5 impasse des Lilas',
      postalCode: '72220',
      city: 'Écommoy',
      birthDate: '1982-09-21',
      upcomingTrips: [
        {
          id: 103,
          date: '18/01/2027',
          boat: null,
          passType: 'pack',
          cardNumber: '2012610',
        },
      ],
      pastTrips: [],
    },
    {
      id: 4,
      lastName: 'Rivière',
      firstName: 'Michel',
      email: 'mriviere@mail.com',
      phone: '06 33 44 55 66',
      address: '12 route de Tours',
      postalCode: '72220',
      city: 'Saint-Ouen-en-Belin',
      birthDate: '1968-11-03',
      upcomingTrips: [
        {
          id: 104,
          date: '18/01/2027',
          boat: 'Bateau n°2',
          passType: 'daily',
          cardNumber: null,
        },
      ],
      pastTrips: [],
    },
    {
      id: 5,
      lastName: 'Garnier',
      firstName: 'Thomas',
      email: 'garniert@mail.fr',
      phone: '06 44 55 66 77',
      address: '8 rue Pasteur',
      postalCode: '72100',
      city: 'Le Mans',
      birthDate: '1990-03-19',
      upcomingTrips: [],
      pastTrips: [],
    },
  ])

  function getMemberById(id) {
    return members.value.find((m) => m.id === Number(id)) || null
  }

  function addMember(memberData) {
    const nextId =
      members.value.length > 0 ? Math.max(...members.value.map((m) => m.id)) + 1 : 1
    const newMember = {
      id: nextId,
      ...memberData,
      upcomingTrips: [],
      pastTrips: [],
    }
    members.value.unshift(newMember)
    return newMember
  }

  function updateMember(id, updatedData) {
    const index = members.value.findIndex((m) => m.id === Number(id))
    if (index === -1) return false
    members.value[index] = {
      ...members.value[index],
      ...updatedData,
    }
    return true
  }

  function deleteMember(id) {
    members.value = members.value.filter((m) => m.id !== Number(id))
  }

  function cancelMemberTrip(memberId, tripId) {
    const member = getMemberById(memberId)
    if (!member) return
    member.upcomingTrips = member.upcomingTrips.filter((t) => t.id !== tripId)
  }

  return {
    members,
    getMemberById,
    addMember,
    updateMember,
    deleteMember,
    cancelMemberTrip,
  }
})
