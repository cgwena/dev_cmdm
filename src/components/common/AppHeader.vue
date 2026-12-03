<script setup>
import { RouterLink } from 'vue-router'

// TEMPORAIRE : sera remplacé par useAuthStore()
const isAuthenticated = true
const isAdmin = true
</script>

<template>
  <header class="app-header">
    <div class="header-container">
      <RouterLink to="/" class="logo">
        Logo
      </RouterLink>

      <nav class="main-nav">
        <RouterLink v-if="isAdmin" :to="{ name: 'admin-dashboard' }" class="nav-link">
          Administration
        </RouterLink>
        <RouterLink v-if="isAuthenticated" :to="{ name: 'calendar' }" class="nav-link">
          Réservation
        </RouterLink>
        <RouterLink :to="{ name: 'infos' }" class="nav-link">
          Informations
        </RouterLink>
        <RouterLink
          v-if="isAuthenticated"
          :to="{ name: 'profile' }"
          class="nav-link"
        >
          Mon compte
        </RouterLink>
        <RouterLink v-else :to="{ name: 'home' }" class="nav-link">
          Connexion
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background-color: var(--color-primary);
  color: #fff;
  height: var(--header-height);
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-container {
  max-width: 1200px;
  height: 100%;
  margin: 0 auto;
  padding: 0 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  font-size: 1.25rem;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
  background: rgba(255, 255, 255, 0.2);
  padding: 0.35rem 0.9rem;
  border-radius: var(--radius-sm);
}

.main-nav {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.nav-link {
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s ease;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: #fff;
  text-decoration: underline;
  text-underline-offset: 4px;
}
</style>
