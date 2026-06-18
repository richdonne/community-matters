import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('@/layouts/PublicLayout.vue'),
      children: [
        { path: '', name: 'home', component: () => import('@/views/HomeView.vue') },
        { path: 'posts', name: 'posts', component: () => import('@/views/PostsView.vue') },
        { path: 'posts/new', name: 'post-create', component: () => import('@/views/PostFormView.vue'), meta: { requiresAuth: true } },
        { path: 'posts/:id/edit', name: 'post-edit', component: () => import('@/views/PostFormView.vue'), meta: { requiresAuth: true } },
        { path: 'posts/:id', name: 'post-detail', component: () => import('@/views/PostDetailView.vue') },
        { path: 'events', name: 'events', component: () => import('@/views/EventsView.vue') },
        { path: 'events/new', name: 'event-create', component: () => import('@/views/EventFormView.vue'), meta: { requiresAuth: true } },
        { path: 'events/:id/edit', name: 'event-edit', component: () => import('@/views/EventFormView.vue'), meta: { requiresAuth: true } },
        { path: 'events/:id', name: 'event-detail', component: () => import('@/views/EventDetailView.vue') },
        { path: 'login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { guest: true } },
        { path: 'register', name: 'register', component: () => import('@/views/RegisterView.vue'), meta: { guest: true } },
      ],
    },
    {
      path: '/admin',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAdmin: true },
      children: [
        { path: '', name: 'admin-dashboard', component: () => import('@/views/admin/AdminDashboardView.vue') },
        { path: 'users', name: 'admin-users', component: () => import('@/views/admin/AdminUsersView.vue') },
        { path: 'posts', name: 'admin-posts', component: () => import('@/views/admin/AdminPostsView.vue') },
        { path: 'events', name: 'admin-events', component: () => import('@/views/admin/AdminEventsView.vue') },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();

  if (!auth.initialized) {
    await auth.fetchMe();
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }

  if (to.meta.requiresAdmin && !auth.isAdmin) {
    return { name: 'home' };
  }

  if (to.meta.guest && auth.isAuthenticated) {
    return { name: 'home' };
  }

  return true;
});

export default router;
