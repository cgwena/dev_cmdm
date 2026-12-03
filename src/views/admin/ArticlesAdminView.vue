<script setup>
import { ref, computed } from 'vue'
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
const formError = ref('')

const form = ref({
  title: '',
  category: 'Actualité',
  content: '',
  published: true,
  pinned: false,
})

const filteredArticles = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return articlesStore.articles

  return articlesStore.articles.filter(
    (article) =>
      article.title.toLowerCase().includes(query) ||
      article.category.toLowerCase().includes(query) ||
      article.content.toLowerCase().includes(query),
  )
})

const modalTitle = computed(() =>
  editingArticleId.value !== null ? 'Modifier l’article' : 'Créer un nouvel article',
)

function formatDateFR(dateISO) {
  if (!dateISO) return ''
  const [year, month, day] = dateISO.split('-').map(Number)
  return new Intl.DateTimeFormat('fr-FR').format(new Date(year, month - 1, day))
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
  editingArticleId.value = article.id
  form.value = {
    title: article.title,
    category: article.category,
    content: article.content,
    published: article.published,
    pinned: article.pinned,
  }
  isEditorModalOpen.value = true
}

function closeEditorModal() {
  isEditorModalOpen.value = false
  editingArticleId.value = null
  formError.value = ''
}

function handleSaveArticle() {
  formError.value = ''

  if (!form.value.title.trim()) {
    formError.value = 'Veuillez saisir un titre pour l’article.'
    return
  }

  if (!form.value.content.trim()) {
    formError.value = 'Veuillez saisir le contenu de l’article.'
    return
  }

  if (editingArticleId.value !== null) {
    articlesStore.updateArticle(editingArticleId.value, form.value)
  } else {
    articlesStore.addArticle(form.value)
  }

  closeEditorModal()
}

function confirmDeleteArticle() {
  if (!articleToDelete.value) return
  articlesStore.deleteArticle(articleToDelete.value.id)
  articleToDelete.value = null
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
          <tr v-for="article in filteredArticles" :key="article.id">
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
                @click="articlesStore.togglePublished(article.id)"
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

          <tr v-if="filteredArticles.length === 0">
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
          required
        />

        <div class="form-group">
          <label for="article-category" class="form-label">Catégorie</label>
          <select id="article-category" v-model="form.category" class="form-control booking-select">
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
            required
          />
        </div>

        <div class="article-options-row">
          <label class="article-checkbox-label">
            <input v-model="form.published" type="checkbox" />
            <span>Publier sur la page Informations</span>
          </label>

          <label class="article-checkbox-label">
            <input v-model="form.pinned" type="checkbox" />
            <span>Épingler en haut de la page</span>
          </label>
        </div>

        <div v-if="formError" class="alert-box alert-danger" role="alert">
          {{ formError }}
        </div>
      </form>

      <template #footer>
        <div class="admin-cal-modal-actions">
          <button type="button" class="btn-flow btn-flow-success" @click="handleSaveArticle">
            Enregistrer
          </button>
          <button type="button" class="btn-flow btn-flow-cancel" @click="closeEditorModal">
            Annuler
          </button>
        </div>
      </template>
    </BaseModal>

    <!-- Modale : Confirmation de suppression -->
    <BaseModal
      :is-open="articleToDelete !== null"
      title="Supprimer cet article ?"
      @close="articleToDelete = null"
    >
      <p v-if="articleToDelete" class="cancel-confirm-text">
        Confirmez-vous la suppression définitive de l’article
        <strong>« {{ articleToDelete.title }} »</strong> ?
      </p>

      <template #footer>
        <div class="modal-actions">
          <BaseButton variant="secondary" @click="articleToDelete = null">Annuler</BaseButton>
          <button type="button" class="btn-flow btn-flow-cancel" @click="confirmDeleteArticle">
            Supprimer
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
