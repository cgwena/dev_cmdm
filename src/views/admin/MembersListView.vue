<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Pencil, Trash2 } from 'lucide-vue-next'
import { useMembersStore } from '@/stores/membersStore'
import { useAuthStore } from '@/stores/authStore'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const router = useRouter()
const membersStore = useMembersStore()
const authStore = useAuthStore()

const searchQuery = ref('')
const memberToDelete = ref(null)
const isDeleting = ref(false)
const deleteError = ref('')

onMounted(() => {
  membersStore.fetchMembers().catch(() => {
    // L'erreur est exposée dans membersStore.error
  })
})

const filteredMembers = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return membersStore.members

  return membersStore.members.filter((member) => {
    const fullName = `${member.lastName} ${member.firstName}`.toLowerCase()
    const reversedName = `${member.firstName} ${member.lastName}`.toLowerCase()
    const email = (member.email || '').toLowerCase()
    const phone = (member.phone || '').toLowerCase()

    return (
      fullName.includes(query) ||
      reversedName.includes(query) ||
      email.includes(query) ||
      phone.includes(query)
    )
  })
})

function formatDateFR(isoDate) {
  if (!isoDate) return 'Aucune'
  const [y, m, d] = String(isoDate).slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

function getNextTripLabel(member) {
  return member.nextTripDate ? formatDateFR(member.nextTripDate) : 'Aucune'
}

function getCardsLabel(member) {
  const memberCards = member.cardSummary?.availableMemberCards ?? 0
  const guestCards = member.cardSummary?.availableGuestCards ?? 0
  return guestCards > 0 ? `${memberCards} (+${guestCards} inv.)` : `${memberCards}`
}

function getId(item) {
  return item?._id || item?.id
}

function isCurrentAdmin(member) {
  const currentId = getId(authStore.user)
  const memberId = getId(member)
  return Boolean(currentId && memberId && String(currentId) === String(memberId))
}

function handleRefreshSearch() {
  membersStore.fetchMembers().catch(() => {})
}

function goToCreateMember() {
  router.push({ name: 'admin-member-detail', params: { id: 'nouveau' } })
}

function goToEditMember(memberId) {
  router.push({ name: 'admin-member-detail', params: { id: memberId } })
}

function askDeleteMember(member) {
  deleteError.value = ''
  memberToDelete.value = member
}

function closeDeleteModal() {
  if (isDeleting.value) return
  deleteError.value = ''
  memberToDelete.value = null
}

async function confirmDeleteMember() {
  if (!memberToDelete.value) return

  isDeleting.value = true
  deleteError.value = ''

  try {
    await membersStore.deleteMember(getId(memberToDelete.value))
    memberToDelete.value = null
  } catch (err) {
    deleteError.value = err.message || 'Impossible de supprimer ce membre.'
  } finally {
    isDeleting.value = false
  }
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
          placeholder="Rechercher par nom, email ou téléphone"
          aria-label="Rechercher un membre par nom, email ou téléphone"
        />
        <button
          type="button"
          class="admin-search-btn"
          aria-label="Actualiser la recherche"
          @click="handleRefreshSearch"
        >
          <Search :size="18" />
        </button>
      </div>

      <button type="button" class="btn-admin-create" @click="goToCreateMember">
        Créer un nouveau membre
      </button>
    </div>

    <div v-if="membersStore.error" class="alert-box alert-danger" role="alert">
      {{ membersStore.error }}
    </div>

    <!-- Tableau des membres -->
    <div class="admin-table-wrapper">
      <table class="admin-members-table">
        <thead>
          <tr>
            <th>Identité</th>
            <th>Contact</th>
            <th class="col-center">Cartes dispo</th>
            <th class="col-center">Prochaine sortie</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="membersStore.loading && membersStore.members.length === 0">
            <td colspan="5" class="admin-table-empty">Chargement des membres...</td>
          </tr>

          <tr v-for="member in filteredMembers" :key="getId(member)">
            <td>{{ member.lastName }} {{ member.firstName }}</td>
            <td>{{ member.email }}</td>
            <td class="col-center">{{ getCardsLabel(member) }}</td>
            <td class="col-center">{{ getNextTripLabel(member) }}</td>
            <td class="col-actions">
              <div class="admin-row-actions">
                <button
                  type="button"
                  class="admin-icon-btn"
                  :aria-label="`Modifier ${member.lastName} ${member.firstName}`"
                  title="Modifier"
                  @click="goToEditMember(getId(member))"
                >
                  <Pencil :size="18" />
                </button>
                <button
                  type="button"
                  class="admin-icon-btn is-danger"
                  :disabled="isCurrentAdmin(member)"
                  :aria-label="`Supprimer ${member.lastName} ${member.firstName}`"
                  :title="
                    isCurrentAdmin(member)
                      ? 'Impossible de supprimer votre propre compte'
                      : 'Supprimer'
                  "
                  @click="askDeleteMember(member)"
                >
                  <Trash2 :size="18" />
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="!membersStore.loading && filteredMembers.length === 0">
            <td colspan="5" class="admin-table-empty">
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
      @close="closeDeleteModal"
    >
      <p v-if="memberToDelete" class="cancel-confirm-text">
        Confirmez-vous la suppression du compte de
        <strong>{{ memberToDelete.lastName }} {{ memberToDelete.firstName }}</strong>
        ({{ memberToDelete.email }}) ? Cette action est irréversible.
      </p>

      <div v-if="deleteError" class="alert-box alert-danger" role="alert">
        {{ deleteError }}
      </div>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" :disabled="isDeleting" @click="closeDeleteModal">
            Annuler
          </BaseButton>
          <button
            type="button"
            class="btn-flow btn-flow-cancel"
            :disabled="isDeleting"
            @click="confirmDeleteMember"
          >
            {{ isDeleting ? 'Suppression...' : 'Supprimer' }}
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
