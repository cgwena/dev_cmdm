<script setup>
import { RouterLink, RouterView } from 'vue-router'
import AppHeader from '@/components/common/AppHeader.vue'
import AppFooter from '@/components/common/AppFooter.vue'
</script>

<template>
  <div class="admin-layout">
    <AppHeader />

    <div class="admin-body">
      <aside class="admin-sidebar">
        <nav class="admin-nav">
          <RouterLink to="/admin" exact-active-class="is-active" class="admin-nav-link">
            Tableau de bord
          </RouterLink>
          <RouterLink to="/admin/calendrier" active-class="is-active" class="admin-nav-link">
            Calendrier
          </RouterLink>
          <RouterLink to="/admin/membres" active-class="is-active" class="admin-nav-link">
            Membres
          </RouterLink>
          <RouterLink to="/admin/bateaux" active-class="is-active" class="admin-nav-link">
            Bateaux
          </RouterLink>
          <RouterLink to="/admin/tarifs" active-class="is-active" class="admin-nav-link">
            Tarifs
          </RouterLink>
          <RouterLink to="/admin/articles" active-class="is-active" class="admin-nav-link">
            Articles
          </RouterLink>
        </nav>
      </aside>

      <main class="admin-main">
        <RouterView />
      </main>
    </div>

    <AppFooter />
  </div>
</template>

<style scoped>
.admin-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.admin-body {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.admin-sidebar {
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  padding: 0.75rem 1rem;
}

.admin-nav {
  display: flex;
  flex-direction: row;
  gap: 0.5rem;
  overflow-x: auto;
}

.admin-nav-link {
  color: var(--color-text-muted);
  text-decoration: none;
  padding: 0.6rem 0.9rem;
  border-radius: var(--radius-md);
  font-weight: 500;
  white-space: nowrap;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.admin-nav-link:hover {
  background-color: var(--color-bg);
  color: var(--color-text);
}

.admin-nav-link.is-active {
  background-color: rgba(74, 144, 226, 0.12);
  color: var(--color-primary);
  font-weight: 600;
}

.admin-main {
  flex: 1;
  padding: 1.5rem;
  max-width: 100%;
}

/* Passage en sidebar fixe à gauche sur tablette / desktop */
@media (min-width: 768px) {
  .admin-body {
    flex-direction: row;
  }

  .admin-sidebar {
    width: var(--sidebar-width);
    flex-shrink: 0;
    border-bottom: none;
    border-right: 1px solid var(--color-border);
    padding: 1.5rem 1rem;
  }

  .admin-nav {
    flex-direction: column;
    position: sticky;
    top: calc(var(--header-height) + 1.5rem);
  }

  .admin-main {
    padding: 2rem;
  }
}
</style>
