<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

async function handleLogout() {
  await auth.logout();
}

const navItems = [
  { name: 'Dashboard', to: '/admin' },
  { name: 'Users', to: '/admin/users' },
  { name: 'Posts', to: '/admin/posts' },
  { name: 'Events', to: '/admin/events' },
];
</script>

<template>
  <div class="min-h-full bg-gray-50">
    <div class="lg:flex lg:min-h-full">
      <aside class="border-b border-gray-200 bg-white lg:w-64 lg:border-b-0 lg:border-r">
        <div class="px-4 py-5">
          <RouterLink to="/" class="text-lg font-semibold text-indigo-600">Community Matters</RouterLink>
          <p class="mt-1 text-sm text-gray-500">Admin panel</p>
        </div>
        <nav class="space-y-1 px-2 pb-4">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="block rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-indigo-600"
            active-class="bg-indigo-50 text-indigo-700"
          >
            {{ item.name }}
          </RouterLink>
        </nav>
        <div class="border-t border-gray-200 px-4 py-4">
          <p class="text-sm text-gray-600">{{ auth.user?.name }}</p>
          <button
            type="button"
            class="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-500"
            @click="handleLogout"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main class="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
