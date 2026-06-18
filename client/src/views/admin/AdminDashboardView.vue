<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { api } from '@/api/client';

const stats = ref({ users: 0, posts: 0, events: 0 });
const loading = ref(true);

onMounted(async () => {
  try {
    const [usersRes, postsRes, eventsRes] = await Promise.all([
      api.admin.users(),
      api.admin.posts(),
      api.admin.events(),
    ]);

    stats.value = {
      users: usersRes.users.length,
      posts: postsRes.posts.length,
      events: eventsRes.events.length,
    };
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
    <p class="mt-2 text-sm text-gray-600">Overview of community activity.</p>

    <div class="mt-8 grid gap-6 sm:grid-cols-3">
      <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <p class="text-sm text-gray-500">Users</p>
        <p class="mt-2 text-3xl font-bold text-gray-900">{{ loading ? '...' : stats.users }}</p>
      </div>
      <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <p class="text-sm text-gray-500">Posts</p>
        <p class="mt-2 text-3xl font-bold text-gray-900">{{ loading ? '...' : stats.posts }}</p>
      </div>
      <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <p class="text-sm text-gray-500">Events</p>
        <p class="mt-2 text-3xl font-bold text-gray-900">{{ loading ? '...' : stats.events }}</p>
      </div>
    </div>
  </div>
</template>
