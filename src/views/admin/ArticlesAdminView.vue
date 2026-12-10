<script setup>
import { ref, computed, onMounted } from 'vue'
import { Search, Pencil, Trash2, Pin } from 'lucide-vue-next'
import { useArticlesStore } from '@/stores/articlesStore'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const articlesStore = useArticlesStore()

const CATEGORIES = ['Actualité', 'Règlement', 'Événement', 'Vie du club']

const searchQuery = ref('')
const isEditorModalOpen = ref(false)
const editingArticleId = ref(null)
const articleToDelete = ref(null)
const pageError = ref('')
const formError = ref('')
const submitting = ref(false)
const togglingArticleId = ref(null)

const form = ref({
  title: '',
  category: 'Actualité',
  content: '',
  published: true,
  pinned: false,
})

onMounted(async () => {
  pageError.value = ''
  try {
    await articlesStore.fetchAdminArticles()
  } catch (err) {
    pageError.value = err.message || 'Impossible de charger les articles.'
  }
})

const filteredArticles = computed(() => {
  const list = Array.isArray(articlesStore.adminArticles) ? articlesStore.adminArticles : []
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return list

  return list.filter(
    (article) =>
      (article.title || '').toLowerCase().includes(query) ||
      (article.category || '').toLowerCase().includes(query) ||
      (article.content || '').toLowerCase().includes(query),
  )
})

const modalTitle = computed(() =>
  editingArticleId.value !== null ? 'Modifier l’article' : 'Créer un nouvel article',
)

function formatDateFR(dateValue) {
  if (!dateValue) return ''
  const date =
    typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
      ? new Date(...dateValue.split('-').map((n, i) => (i === 1 ? Number(n) - 1 : Number(n))))
      : new Date(dateValue)

  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('fr-FR').format(date)
}

function openCreateModal() {
  formError.value = ''
  editingArticleId.value = null
  form.value = {
    title: '',
    category: 'Actualité',
    content: '',
    published: true,
    pinned: false,
  }
  isEditorModalOpen.value = true
}

function openEditModal(article) {
  formError.value = ''
  editingArticleId.value = article._id
  form.value = {
    title: article.title,
    category: article.category,
    content: article.content,
    published: Boolean(article.published),
    pinned: Boolean(article.pinned),
  }
  isEditorModalOpen.value = true
}

function closeEditorModal() {
  if (submitting.value) return
  isEditorModalOpen.value = false
  editingArticleId.value = null
  formError.value = ''
}

async function handleSaveArticle() {
  if (submitting.value) return
  formError.value = ''

  const title = form.value.title.trim()
  const content = form.value.content.trim()

  if (!title) {
    formError.value = 'Veuillez saisir un titre pour l’article.'
    return
  }

  if (!content) {
    formError.value = 'Veuillez saisir le contenu de l’article.'
    return
  }

  submitting.value = true
  try {
    const payload = {
      title,
      category: form.value.category,
      content,
      published: form.value.published,
      pinned: form.value.pinned,
    }

    if (editingArticleId.value !== null) {
      await articlesStore.updateArticle(editingArticleId.value, payload)
    } else {
      await articlesStore.createArticle(payload)
    }

    isEditorModalOpen.value = false
    editingArticleId.value = null
  } catch (err) {
    formError.value = err.message || 'Erreur lors de l’enregistrement de l’article.'
  } finally {
    submitting.value = false
  }
}

async function handleTogglePublished(article) {
  if (togglingArticleId.value === article._id) return
  pageError.value = ''
  togglingArticleId.value = article._id

  try {
    await articlesStore.updateArticle(article._id, {
      published: !article.published,
    })
  } catch (err) {
    pageError.value = err.message || 'Impossible de modifier le statut de publication.'
  } finally {
    togglingArticleId.value = null
  }
}

async function confirmDeleteArticle() {
  if (!articleToDelete.value || submitting.value) return
  pageError.value = ''
  submitting.value = true

  try {
    await articlesStore.deleteArticle(articleToDelete.value._id)
    articleToDelete.value = null
  } catch (err) {
    pageError.value = err.message || 'Impossible de supprimer cet article.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="admin-articles-page">
    <!-- Barre supérieure : recherche + bouton création -->
    <div class="admin-members-toolbar">
      <div class="admin-search-group">
        <input
          v-model="searchQuery"
          type="search"
          class="admin-search-input"
          placeholder="Rechercher un article"
          aria-label="Rechercher un article"
        />
        <button type="button" class="admin-search-btn" aria-label="Rechercher">
          <Search :size="18" />
        </button>
      </div>

      <button type="button" class="btn-admin-create" @click="openCreateModal">
        Créer un article
      </button>
    </div>

    <div v-if="pageError" class="alert-box alert-danger" role="alert">
      {{ pageError }}
    </div>

    <!-- Tableau des articles -->
    <div class="admin-table-wrapper">
      <table class="admin-members-table">
        <thead>
          <tr>
            <th>Titre</th>
            <th>Catégorie</th>
            <th class="col-center">Date</th>
            <th class="col-center">Statut</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="article in filteredArticles" :key="article._id">
            <td>
              <div class="article-title-cell">
                <Pin
                  v-if="article.pinned"
                  :size="15"
                  class="article-pin-icon"
                  title="Article épinglé"
                />
                <span>{{ article.title }}</span>
              </div>
            </td>
            <td>
              <span class="article-category-pill">{{ article.category }}</span>
            </td>
            <td class="col-center">{{ formatDateFR(article.createdAt) }}</td>
            <td class="col-center">
              <button
                type="button"
                :class="['article-status-btn', article.published ? 'is-published' : 'is-draft']"
                :title="
                  article.published
                    ? 'Cliquer pour passer en brouillon'
                    : 'Cliquer pour publier'
                "
                :disabled="togglingArticleId === article._id"
                @click="handleTogglePublished(article)"
              >
                {{ article.published ? 'Publié' : 'Brouillon' }}
              </button>
            </td>
            <td class="col-actions">
              <div class="admin-row-actions">
                <button
                  type="button"
                  class="admin-icon-btn"
                  :aria-label="`Modifier ${article.title}`"
                  title="Modifier"
                  @click="openEditModal(article)"
                >
                  <Pencil :size="18" />
                </button>
                <button
                  type="button"
                  class="admin-icon-btn is-danger"
                  :aria-label="`Supprimer ${article.title}`"
                  title="Supprimer"
                  @click="articleToDelete = article"
                >
                  <Trash2 :size="18" />
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="!articlesStore.loading && filteredArticles.length === 0">
            <td colspan="5" class="admin-table-empty">
              Aucun article ne correspond à votre recherche.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modale : Création / Modification d'un article -->
    <BaseModal :is-open="isEditorModalOpen" :title="modalTitle" @close="closeEditorModal">
      <form class="article-editor-form" @submit.prevent="handleSaveArticle">
        <BaseInput
          id="article-title"
          v-model="form.title"
          label="Titre"
          placeholder="Ex. Empoissonnement de printemps"
          :disabled="submitting"
          required
        />

        <div class="form-group">
          <label for="article-category" class="form-label">Catégorie</label>
          <select
            id="article-category"
            v-model="form.category"
            class="form-control booking-select"
            :disabled="submitting"
          >
            <option v-for="cat in CATEGORIES" :key="cat" :value="cat">
              {{ cat }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="article-content" class="form-label">Contenu</label>
          <textarea
            id="article-content"
            v-model="form.content"
            rows="6"
            class="article-textarea"
            placeholder="Rédigez les informations à afficher sur la page Informations..."
            :disabled="submitting"
            required
          />
        </div>

        <div class="article-options-row">
          <label class="article-checkbox-label">
            <input v-model="form.published" type="checkbox" :disabled="submitting" />
            <span>Publier sur la page Informations</span>
          </label>

          <label class="article-checkbox-label">
            <input v-model="form.pinned" type="checkbox" :disabled="submitting" />
            <span>Épingler en haut de la page</span>
          </label>
        </div>

        <div v-if="formError" class="alert-box alert-danger" role="alert">
          {{ formError }}
        </div>
      </form>

      <template #footer>
        <div class="admin-cal-modal-actions">
          <button
            type="button"
            class="btn-flow btn-flow-success"
            :disabled="submitting"
            @click="handleSaveArticle"
          >
            {{ submitting ? 'Enregistrement...' : 'Enregistrer' }}
          </button>
          <button
            type="button"
            class="btn-flow btn-flow-cancel"
            :disabled="submitting"
            @click="closeEditorModal"
          >
            Annuler
          </button>
        </div>
      </template>
    </BaseModal>

    <!-- Modale : Confirmation de suppression -->
    <BaseModal
      :is-open="articleToDelete !== null"
      title="Supprimer cet article ?"
      @close="!submitting && (articleToDelete = null)"
    >
      <p v-if="articleToDelete" class="cancel-confirm-text">
        Confirmez-vous la suppression définitive de l’article
        <strong>« {{ articleToDelete.title }} »</strong> ?
      </p>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" :disabled="submitting" @click="articleToDelete = null">
            Annuler
          </BaseButton>
          <button
            type="button"
            class="btn-flow btn-flow-cancel"
            :disabled="submitting"
            @click="confirmDeleteArticle"
          >
            {{ submitting ? 'Suppression...' : 'Supprimer' }}
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
