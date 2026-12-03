import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useArticlesStore = defineStore('articles', () => {
  const articles = ref([
    {
      id: 1,
      title: 'Empoissonnement d’automne et ouverture de saison',
      category: 'Actualité',
      content:
        'Un lâcher de truites arc-en-ciel et farios a été effectué cette semaine sur le plan d’eau.\n\nLes niveaux sont excellents et la clarté de l’eau permet déjà de belles pêches en sèche comme en nymphe. Pensez à réserver votre poste ou votre barque avant de vous déplacer.',
      published: true,
      pinned: false,
      createdAt: '2026-11-18',
    },
    {
      id: 2,
      title: 'Rappel du règlement intérieur (pêche en no-kill)',
      category: 'Règlement',
      content:
        'La pêche s’effectue exclusivement à la mouche fouettée avec des hameçons simples sans ardillon (ou ardillon écrasé).\n\nL’épuisette à mailles caoutchouc est obligatoire afin de préserver le mucus des poissons lors de la remise à l’eau.',
      published: true,
      pinned: true,
      createdAt: '2026-11-05',
    },
    {
      id: 3,
      title: 'Concours amical du 29 novembre',
      category: 'Événement',
      content:
        'Rendez-vous dès 8h00 au chalet du réservoir pour le café d’accueil et le tirage au sort des rotations.\n\nLa jauge est limitée à 12 pêcheurs sur cette journée spéciale.',
      published: true,
      pinned: false,
      createdAt: '2026-11-12',
    },
    {
      id: 4,
      title: 'Fermeture annuelle de fin d’année (brouillon)',
      category: 'Vie du club',
      content:
        'Le réservoir sera fermé les 24 et 25 décembre. Les horaires habituels reprendront dès le 26 décembre.',
      published: false,
      pinned: false,
      createdAt: '2026-11-25',
    },
  ])

  const publishedArticles = computed(() =>
    [...articles.value]
      .filter((article) => article.published)
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
        return b.createdAt.localeCompare(a.createdAt)
      }),
  )

  function getTodayISO() {
    const now = new Date()
    const y = now.getFullYear()
    const m = String(now.getMonth() + 1).padStart(2, '0')
    const d = String(now.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }

  function addArticle({ title, category, content, published, pinned }) {
    const nextId =
      articles.value.length > 0 ? Math.max(...articles.value.map((a) => a.id)) + 1 : 1

    articles.value.unshift({
      id: nextId,
      title: title.trim(),
      category,
      content: content.trim(),
      published: Boolean(published),
      pinned: Boolean(pinned),
      createdAt: getTodayISO(),
    })
  }

  function updateArticle(id, { title, category, content, published, pinned }) {
    const article = articles.value.find((a) => a.id === id)
    if (!article) return
    article.title = title.trim()
    article.category = category
    article.content = content.trim()
    article.published = Boolean(published)
    article.pinned = Boolean(pinned)
  }

  function togglePublished(id) {
    const article = articles.value.find((a) => a.id === id)
    if (!article) return
    article.published = !article.published
  }

  function deleteArticle(id) {
    articles.value = articles.value.filter((a) => a.id !== id)
  }

  return {
    articles,
    publishedArticles,
    addArticle,
    updateArticle,
    togglePublished,
    deleteArticle,
  }
})
