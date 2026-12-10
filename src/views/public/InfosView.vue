<script setup>
import { ref, computed, onMounted } from 'vue'
import { Pin, Calendar, Anchor, Users, Euro } from 'lucide-vue-next'
import { useArticlesStore } from '@/stores/articlesStore'
import { useSettingsStore } from '@/stores/settingsStore'
import BaseCard from '@/components/common/BaseCard.vue'

const articlesStore = useArticlesStore()
const settingsStore = useSettingsStore()

const selectedCategory = ref('Tous')
const errorMessage = ref('')

onMounted(async () => {
  errorMessage.value = ''
  const [articlesResult] = await Promise.allSettled([
    articlesStore.fetchArticles(),
    settingsStore.fetchSettings(),
    settingsStore.fetchBoats(),
  ])

  if (articlesResult.status === 'rejected') {
    errorMessage.value =
      articlesResult.reason?.message || 'Impossible de charger les actualités du réservoir.'
  }
})

const publishedArticles = computed(() => {
  const list = Array.isArray(articlesStore.publishedArticles)
    ? articlesStore.publishedArticles
    : articlesStore.articles.filter((a) => a.published)

  return [...list].sort((a, b) => {
    if (Boolean(b.pinned) !== Boolean(a.pinned)) {
      return Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
    }
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  })
})

const categories = computed(() => {
  const unique = new Set(publishedArticles.value.map((a) => a.category).filter(Boolean))
  return ['Tous', ...unique]
})

const visibleArticles = computed(() => {
  if (selectedCategory.value === 'Tous') {
    return publishedArticles.value
  }
  return publishedArticles.value.filter((a) => a.category === selectedCategory.value)
})

function formatDateFR(dateValue) {
  if (!dateValue) return ''
  const date =
    typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
      ? new Date(...dateValue.split('-').map((n, i) => (i === 1 ? Number(n) - 1 : Number(n))))
      : new Date(dateValue)

  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}
</script>

<template>
  <div class="infos-page">
    <div class="page-header">
      <h1 class="page-title">Informations & Actualités du réservoir</h1>
      <p class="page-subtitle">
        Retrouvez les dernières nouvelles du plan d’eau, les règles de pêche et les tarifs en
        vigueur.
      </p>
    </div>

    <!-- Bandeau d'informations pratiques relié aux paramètres admin -->
    <section class="infos-highlights-grid" aria-label="Tarifs et capacité du réservoir">
      <BaseCard class="info-highlight-card">
        <div class="info-highlight-icon">
          <Euro :size="20" />
        </div>
        <div>
          <h2 class="info-highlight-title">Tarifs journaliers</h2>
          <p class="info-highlight-text">
            Du bord : <strong>{{ settingsStore.prices.cardWithoutBoat }} €</strong> ·
            Avec bateau : <strong>{{ settingsStore.prices.cardWithBoat }} €</strong>
            <template v-if="settingsStore.prices.pack10">
              · Carnet 10 : <strong>{{ settingsStore.prices.pack10 }} €</strong>
            </template>
            <template v-if="settingsStore.prices.pack25">
              · Carnet 25 : <strong>{{ settingsStore.prices.pack25 }} €</strong>
            </template>
          </p>
        </div>
      </BaseCard>

      <BaseCard class="info-highlight-card">
        <div class="info-highlight-icon">
          <Users :size="20" />
        </div>
        <div>
          <h2 class="info-highlight-title">Capacité d’accueil</h2>
          <p class="info-highlight-text">
            Jusqu’à <strong>{{ settingsStore.rules.maxCapacity }} pêcheurs</strong> par
            journée ({{ settingsStore.rules.maxSimultaneousBookings }} réservations
            simultanées max.)
          </p>
        </div>
      </BaseCard>

      <BaseCard class="info-highlight-card">
        <div class="info-highlight-icon">
          <Anchor :size="20" />
        </div>
        <div>
          <h2 class="info-highlight-title">Flotte du club</h2>
          <p class="info-highlight-text">
            <strong>{{ settingsStore.availableBoats.length }}</strong>
            {{ settingsStore.availableBoats.length > 1 ? 'bateaux disponibles' : 'bateau disponible' }}
            à la réservation
          </p>
        </div>
      </BaseCard>
    </section>

    <div v-if="errorMessage" class="alert-box alert-danger" role="alert">
      {{ errorMessage }}
    </div>

    <!-- Filtres par catégorie -->
    <div class="infos-filters" role="tablist" aria-label="Filtrer par catégorie">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        role="tab"
        :aria-selected="selectedCategory === cat"
        :class="['infos-filter-pill', { 'is-active': selectedCategory === cat }]"
        @click="selectedCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <!-- Liste des articles publiés -->
    <p v-if="articlesStore.loading && visibleArticles.length === 0" class="profile-empty-text">
      Chargement des actualités...
    </p>

    <div v-else-if="visibleArticles.length > 0" class="infos-articles-list">
      <BaseCard
        v-for="article in visibleArticles"
        :key="article._id || article.id"
        :class="['info-article-card', { 'is-pinned': article.pinned }]"
      >
        <div class="info-article-meta">
          <span class="article-category-pill">{{ article.category }}</span>

          <span v-if="article.pinned" class="info-pinned-badge">
            <Pin :size="13" />
            <span>À la une</span>
          </span>

          <span class="info-article-date">
            <Calendar :size="14" />
            <span>{{ formatDateFR(article.createdAt) }}</span>
          </span>
        </div>

        <h2 class="info-article-title">{{ article.title }}</h2>
        <p class="info-article-content">{{ article.content }}</p>
      </BaseCard>
    </div>

    <BaseCard v-else class="infos-empty-card">
      <p class="profile-empty-text">Aucune information publiée dans cette catégorie pour le moment.</p>
    </BaseCard>
  </div>
</template>
