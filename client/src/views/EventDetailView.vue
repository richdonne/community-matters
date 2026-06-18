<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { api, type Event } from '@/api/client';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const auth = useAuthStore();
const event = ref<Event | null>(null);
const loading = ref(true);
const error = ref('');

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

onMounted(async () => {
  try {
    const response = await api.events.get(Number(route.params.id));
    event.value = response.event;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load event';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
    <p v-if="loading" class="text-gray-500">Loading event...</p>
    <p v-else-if="error" class="text-red-600">{{ error }}</p>

    <article v-else-if="event" class="rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">{{ event.title }}</h1>
          <p class="mt-2 text-sm text-gray-500">{{ formatDate(event.startsAt) }} · {{ event.location }}</p>
        </div>
        <RouterLink
          v-if="auth.user && (auth.user.id === event.createdById || auth.isAdmin)"
          :to="`/events/${event.id}/edit`"
          class="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
        >
          Edit
        </RouterLink>
      </div>
      <div class="prose mt-6 max-w-none whitespace-pre-wrap text-gray-700">{{ event.description }}</div>
    </article>
  </div>
</template>
