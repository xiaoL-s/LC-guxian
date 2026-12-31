import { createRouter, createWebHashHistory } from 'vue-router'
import { getToken } from '@/utils/request'

const router = createRouter({
  // hash 模式：静态托管无需额外 rewrite，局域网/nginx 都能直接打开
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/home' },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/Login.vue'),
      meta: { title: '登录', public: true }
    },
    {
      path: '/home',
      name: 'home',
      component: () => import('@/views/Home.vue'),
      meta: { title: '首页' }
    },
    {
      path: '/produce',
      name: 'produce',
      component: () => import('@/views/Produce.vue'),
      meta: { title: '生产' }
    },
    {
      path: '/suborder',
      name: 'suborder',
      component: () => import('@/views/SubOrder.vue'),
      meta: { title: '子单生产' }
    },
    {
      path: '/income',
      name: 'income',
      component: () => import('@/views/Income.vue'),
      meta: { title: '我的收入' }
    },
    { path: '/:pathMatch(.*)*', redirect: '/home' }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to) => {
  const pageTitle = to.meta.title as string | undefined
  document.title = pageTitle && pageTitle !== '首页' ? `${pageTitle} · 固贤纱窗厂` : '固贤纱窗厂'

  const token = getToken()
  if (!to.meta.public && !token) {
    return { name: 'login', replace: true }
  }
  if (to.name === 'login' && token) {
    return { name: 'home', replace: true }
  }
  return true
})

export default router
