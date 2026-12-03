<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Pencil, Trash2 } from 'lucide-vue-next'
import { useAdminMembersStore } from '@/stores/adminMembersStore'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const router = useRouter()
const membersStore = useAdminMembersStore()

const searchQuery = ref('')
const memberToDelete = ref(null)

const filteredMembers = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return membersStore.members

  return membersStore.members.filter((member) => {
    const fullName = `${member.lastName} ${member.firstName}`.toLowerCase()
    const reversedName = `${member.firstName} ${member.lastName}`.toLowerCase()
    return (
      fullName.includes(query) ||
      reversedName.includes(query) ||
      member.email.toLowerCase().includes(query)
    )
  })
})

function getNextTripLabel(member) {
  return member.upcomingTrips.length > 0 ? member.upcomingTrips[0].date : 'Aucune'
}

function goToCreateMember() {
  router.push({ name: 'admin-member-detail', params: { id: 'nouveau' } })
}

function goToEditMember(memberId) {
  router.push({ name: 'admin-member-detail', params: { id: memberId } })
}

function askDeleteMember(member) {
  memberToDelete.value = member
}

function confirmDeleteMember() {
  if (!memberToDelete.value) return
  membersStore.deleteMember(memberToDelete.value.id)
  memberToDelete.value = null
}
</script>

<template>
  <div class="admin-members-page">
    <!-- Barre supérieure : recherche + bouton création -->
    <div class="admin-members-toolbar">
      <div class="admin-search-group">
        <input
          v-model="searchQuery"
          type="search"
          class="admin-search-input"
          placeholder="Rechercher par nom ou email"
          aria-label="Rechercher un membre par nom ou email"
        />
        <button
          type="button"
          class="admin-search-btn"
          aria-label="Lancer la recherche"
        >
          <Search :size="18" />
        </button>
      </div>

      <button
        type="button"
        class="btn-admin-create"
        @click="goToCreateMember"
      >
        Créer un nouveau membre
      </button>
    </div>

    <!-- Tableau des membres -->
    <div class="admin-table-wrapper">
      <table class="admin-members-table">
        <thead>
          <tr>
            <th>Identité</th>
            <th>Contact</th>
            <th class="col-center">Prochaine sortie</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="member in filteredMembers" :key="member.id">
            <td>{{ member.lastName }} {{ member.firstName }}</td>
            <td>{{ member.email }}</td>
            <td class="col-center">{{ getNextTripLabel(member) }}</td>
            <td class="col-actions">
              <div class="admin-row-actions">
                <button
                  type="button"
                  class="admin-icon-btn"
                  :aria-label="`Modifier ${member.lastName} ${member.firstName}`"
                  title="Modifier"
                  @click="goToEditMember(member.id)"
                >
                  <Pencil :size="18" />
                </button>
                <button
                  type="button"
                  class="admin-icon-btn is-danger"
                  :aria-label="`Supprimer ${member.lastName} ${member.firstName}`"
                  title="Supprimer"
                  @click="askDeleteMember(member)"
                >
                  <Trash2 :size="18" />
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="filteredMembers.length === 0">
            <td colspan="4" class="admin-table-empty">
              Aucun membre ne correspond à votre recherche.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modale de confirmation de suppression -->
    <BaseModal
      :is-open="memberToDelete !== null"
      title="Supprimer ce membre ?"
      @close="memberToDelete = null"
    >
      <p v-if="memberToDelete" class="cancel-confirm-text">
        Confirmez-vous la suppression du compte de
        <strong>{{ memberToDelete.lastName }} {{ memberToDelete.firstName }}</strong>
        ({{ memberToDelete.email }}) ? Cette action est irréversible.
      </p>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="memberToDelete = null">Annuler</BaseButton>
          <button type="button" class="btn-flow btn-flow-cancel" @click="confirmDeleteMember">
            Supprimer
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
