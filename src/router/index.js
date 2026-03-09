import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../components/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../components/Register.vue')
  },
  {
    path: '/',
    redirect: '/dairy'
  },
  {
    path: '/dairy',
    name: 'Dairy',
    component: () => import('../components/DairyList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/write',
    name: 'WriteDairy',
    component: () => import('../components/WriteDairy.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/user',
    name: 'UserInfo',
    component: () => import('../components/UserInfo.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  
  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router