import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api, type User } from '@/api/client';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const loading = ref(false);
  const initialized = ref(false);

  const isAuthenticated = computed(() => user.value !== null);
  const isAdmin = computed(() => user.value?.role === 'ADMIN');

  async function fetchMe() {
    loading.value = true;
    try {
      const response = await api.auth.me();
      user.value = response.user;
    } catch {
      user.value = null;
    } finally {
      loading.value = false;
      initialized.value = true;
    }
  }

  async function login(email: string, password: string) {
    const response = await api.auth.login({ email, password });
    user.value = response.user;
  }

  async function register(name: string, email: string, password: string) {
    const response = await api.auth.register({ name, email, password });
    user.value = response.user;
  }

  async function logout() {
    await api.auth.logout();
    user.value = null;
  }

  return {
    user,
    loading,
    initialized,
    isAuthenticated,
    isAdmin,
    fetchMe,
    login,
    register,
    logout,
  };
});
