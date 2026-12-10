import { createRouter, createWebHistory } from 'vue-router'

// Layouts
import PublicLayout from '@/layouts/PublicLayout.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'

import { useAuthStore } from '@/stores/authStore'

const routes = [
  // ==========================================
  // ZONE PUBLIQUE & MEMBRES (Header + Footer complet)
  // ==========================================
  {
    path: '/',
    component: PublicLayout,
    children: [
      // --- Routes publiques ---
      {
        path: '',
        name: 'home',
        component: () => import('@/views/public/HomeView.vue'),
      },
      {
        path: 'infos',
        name: 'infos',
        component: () => import('@/views/public/InfosView.vue'),
      },
      {
        path: 'infos/:id',
        name: 'article-detail',
        component: () => import('@/views/public/ArticleDetailView.vue'),
      },

      // --- Routes membres (protégées) ---
      {
        path: 'reservation',
        name: 'calendar',
        component: () => import('@/views/member/CalendarView.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'reservation/recapitulatif',
        name: 'booking-summary',
        component: () => import('@/views/member/BookingSummaryView.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'reservation/paiement',
        name: 'booking-payment',
        component: () => import('@/views/member/BookingPaymentView.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'reservation/confirmation',
        name: 'booking-confirmation',
        component: () => import('@/views/member/BookingConfirmationView.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'profil',
        name: 'profile',
        component: () => import('@/views/member/ProfileView.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'profil/modifier',
        name: 'profile-edit',
        component: () => import('@/views/member/ProfileEditView.vue'),
        meta: { requiresAuth: true },
      },
    ],
  },

  // ==========================================
  // ZONE ADMINISTRATEUR (Header + Sidebar + Footer minimaliste)
  // ==========================================
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      {
        path: '',
        name: 'admin-dashboard',
        component: () => import('@/views/admin/DashboardView.vue'),
      },
      {
        path: 'calendrier',
        name: 'admin-calendar',
        component: () => import('@/views/admin/AdminCalendarView.vue'),
      },
      {
        path: 'membres',
        name: 'admin-members',
        component: () => import('@/views/admin/MembersListView.vue'),
      },
      {
        path: 'membres/:id',
        name: 'admin-member-detail',
        component: () => import('@/views/admin/MemberEditView.vue'),
      },
      {
        path: 'bateaux',
        name: 'admin-boats',
        component: () => import('@/views/admin/BoatsView.vue'),
      },
      {
        path: 'tarifs',
        name: 'admin-pricing',
        component: () => import('@/views/admin/PricingView.vue'),
      },
      {
        path: 'articles',
        name: 'admin-articles',
        component: () => import('@/views/admin/ArticlesAdminView.vue'),
      },
    ],
  },

  // ==========================================
  // REDIRECTION PAR DÉFAUT (404 -> Accueil)
  // ==========================================
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

// ==========================================
// GARDIEN DE NAVIGATION (Sécurité)
// ==========================================
router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  if (!authStore.isInitialized) {
    await authStore.initAuth()
  }

  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return authStore.isAuthenticated
      ? { name: 'home' }
      : { name: 'home', query: { auth: 'login', redirect: to.fullPath } }
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'home', query: { auth: 'login', redirect: to.fullPath } }
  }
})

export default router
