<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
</script>

<template>
  <div class="bg-white">
    <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="text-center">
        <h1 class="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Community Matters
        </h1>
        <p class="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
          Share news, organize events, and keep your community connected.
        </p>
        <div class="mt-8 flex flex-wrap justify-center gap-4">
          <RouterLink
            to="/posts"
            class="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
          >
            Browse posts
          </RouterLink>
          <RouterLink
            to="/events"
            class="rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 ring-1 ring-gray-300 hover:bg-gray-50"
          >
            View events
          </RouterLink>
          <RouterLink
            v-if="auth.isAuthenticated"
            to="/posts/new"
            class="rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-indigo-600 ring-1 ring-indigo-200 hover:bg-indigo-50"
          >
            Create a post
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
