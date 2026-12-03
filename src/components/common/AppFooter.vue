<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <footer class="app-footer">
    <div class="footer-container">
      <div class="footer-col">
        <span>Contacts</span>
      </div>
      <div class="footer-col">
        <span>Infos légales</span>
      </div>
      <div class="footer-col">
        <RouterLink :to="{ name: 'infos' }" class="footer-link">Navigation</RouterLink>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  background-color: var(--color-accent);
  color: #fff;
  padding: 1.25rem 1.5rem;
  margin-top: auto;
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  font-size: 0.9rem;
}

.footer-link {
  color: #fff;
  text-decoration: none;
}

.footer-link:hover {
  text-decoration: underline;
}
</style>