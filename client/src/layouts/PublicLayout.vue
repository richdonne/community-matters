<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

async function handleLogout() {
  await auth.logout();
}
</script>

<template>
  <div class="min-h-full">
    <header class="border-b border-gray-200 bg-white">
      <nav class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-8">
          <RouterLink to="/" class="text-lg font-semibold text-indigo-600">
            Community Matters
          </RouterLink>
          <div class="hidden gap-6 sm:flex">
            <RouterLink to="/posts" class="text-sm font-medium text-gray-700 hover:text-indigo-600">Posts</RouterLink>
            <RouterLink to="/events" class="text-sm font-medium text-gray-700 hover:text-indigo-600">Events</RouterLink>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <template v-if="auth.isAuthenticated">
            <span class="hidden text-sm text-gray-600 sm:inline">{{ auth.user?.name }}</span>
            <RouterLink
              v-if="auth.isAdmin"
              to="/admin"
              class="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
            >
              Admin
            </RouterLink>
            <button
              type="button"
              class="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              @click="handleLogout"
            >
              Sign out
            </button>
          </template>
          <template v-else>
            <RouterLink to="/login" class="text-sm font-medium text-gray-700 hover:text-indigo-600">Sign in</RouterLink>
            <RouterLink
              to="/register"
              class="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Register
            </RouterLink>
          </template>
        </div>
      </nav>
    </header>

    <main>
      <RouterView />
    </main>
  </div>
</template>
