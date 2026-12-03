<script setup>
import { ref, computed } from 'vue'
import { Pin, Calendar, Anchor, Users, Euro } from 'lucide-vue-next'
import { useArticlesStore } from '@/stores/articlesStore'
import { useSettingsStore } from '@/stores/settingsStore'
import BaseCard from '@/components/common/BaseCard.vue'

const articlesStore = useArticlesStore()
const settingsStore = useSettingsStore()

const selectedCategory = ref('Tous')

const categories = computed(() => {
  const unique = new Set(articlesStore.publishedArticles.map((a) => a.category))
  return ['Tous', ...unique]
})

const visibleArticles = computed(() => {
  if (selectedCategory.value === 'Tous') {
    return articlesStore.publishedArticles
  }
  return articlesStore.publishedArticles.filter((a) => a.category === selectedCategory.value)
})

function formatDateFR(dateISO) {
  if (!dateISO) return ''
  const [year, month, day] = dateISO.split('-').map(Number)
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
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
            Du bord : <strong>{{ settingsStore.generalSettings.cardWithoutBoatPrice }} €</strong> ·
            Avec bateau : <strong>{{ settingsStore.generalSettings.cardWithBoatPrice }} €</strong>
            <template v-if="settingsStore.generalSettings.packPrice">
              · Carnet : <strong>{{ settingsStore.generalSettings.packPrice }} €</strong>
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
            Jusqu’à <strong>{{ settingsStore.generalSettings.maxCapacity }} pêcheurs</strong> par
            journée ({{ settingsStore.generalSettings.maxSimultaneousBookings }} réservations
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
    <div v-if="visibleArticles.length > 0" class="infos-articles-list">
      <BaseCard
        v-for="article in visibleArticles"
        :key="article.id"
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
