// import { defineStore } from 'pinia'
// import { ref, computed } from 'vue'

// export const useAuthStore = defineStore('auth', () => {
//   const user = ref(null)

//   const isAuthenticated = computed(() => user.value !== null)
//   const isAdmin = computed(() => user.value?.role === 'admin')

//   // TEMPORAIRE : simulation avant branchement sur l'API Node.js / PostgreSQL
//   function login(email) {
//     const role = email.toLowerCase().includes('admin') ? 'admin' : 'member'
//     user.value = {
//       id: 1,
//       firstName: role === 'admin' ? 'Laurent' : 'Jean',
//       lastName: role === 'admin' ? 'Admin' : 'Dupont',
//       email,
//       role,
//     }
//   }

//   function logout() {
//     user.value = null
//   }

//   return {
//     user,
//     isAuthenticated,
//     isAdmin,
//     login,
//     logout,
//   }
// })