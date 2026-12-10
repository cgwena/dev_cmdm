import { ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/services/api'

function extractArticlesArray(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.articles)) return data.articles
  if (Array.isArray(data?.data)) return data.data
  return []
}

function getArticleId(article) {
  return article?._id || article?.id
}

function getPublishedFlag(article) {
  return Boolean(article?.published ?? article?.isPublished)
}

export const useArticlesStore = defineStore('articles', () => {
  const publishedArticles = ref([])
  const adminArticles = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function fetchPublishedArticles(category = '') {
    loading.value = true
    error.value = null
    try {
      const data = await api.get('/articles', {
        params: category && category !== 'Tous' ? { category } : undefined,
      })
      const list = extractArticlesArray(data)
      publishedArticles.value = list
      return list
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchAdminArticles(search = '') {
    loading.value = true
    error.value = null
    try {
      const data = await api.get('/articles/admin', {
        params: search ? { search } : undefined,
      })
      const list = extractArticlesArray(data)
      adminArticles.value = list
      return list
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  // Alias pratique si un composant appelle fetchArticles()
  async function fetchArticles(options = {}) {
    if (options?.includeDrafts) {
      return fetchAdminArticles(options?.search || '')
    }
    return fetchPublishedArticles(options?.category || '')
  }

  async function createArticle(payload) {
    error.value = null
    try {
      const created = await api.post('/articles', payload)
      const article = created?.article || created?.data || created
      if (article) {
        adminArticles.value.unshift(article)
        if (getPublishedFlag(article)) {
          publishedArticles.value.unshift(article)
        }
      }
      return article
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function updateArticle(articleId, payload) {
    error.value = null
    try {
      const updatedRaw = await api.patch(`/articles/${articleId}`, payload)
      const updated = updatedRaw?.article || updatedRaw?.data || updatedRaw

      const adminIndex = adminArticles.value.findIndex((a) => getArticleId(a) === articleId)
      if (adminIndex !== -1) {
        adminArticles.value[adminIndex] = updated
      }

      const pubIndex = publishedArticles.value.findIndex((a) => getArticleId(a) === articleId)
      if (getPublishedFlag(updated)) {
        if (pubIndex !== -1) {
          publishedArticles.value[pubIndex] = updated
        } else {
          publishedArticles.value.unshift(updated)
        }
      } else if (pubIndex !== -1) {
        publishedArticles.value.splice(pubIndex, 1)
      }

      return updated
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function togglePublished(article) {
    const id = getArticleId(article)
    const nextState = !getPublishedFlag(article)
    return updateArticle(id, { published: nextState, isPublished: nextState })
  }

  async function deleteArticle(articleId) {
    error.value = null
    try {
      await api.delete(`/articles/${articleId}`)
      adminArticles.value = adminArticles.value.filter((a) => getArticleId(a) !== articleId)
      publishedArticles.value = publishedArticles.value.filter(
        (a) => getArticleId(a) !== articleId,
      )
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function getPublishedArticleById(articleId) {
    let found = publishedArticles.value.find((a) => getArticleId(a) === articleId)
    if (found) return found

    await fetchPublishedArticles()
    return publishedArticles.value.find((a) => getArticleId(a) === articleId) || null
  }

  return {
    publishedArticles,
    adminArticles,
    loading,
    error,
    fetchPublishedArticles,
    fetchAdminArticles,
    fetchArticles,
    createArticle,
    updateArticle,
    togglePublished,
    deleteArticle,
    getPublishedArticleById,
  }
})
