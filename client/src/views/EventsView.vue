<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, type Event } from '@/api/client';

const events = ref<Event[]>([]);
const loading = ref(true);
const error = ref('');

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

onMounted(async () => {
  try {
    const response = await api.events.list();
    events.value = response.events;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load events';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="mb-8 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Events</h1>
        <p class="mt-1 text-sm text-gray-600">Upcoming community gatherings</p>
      </div>
      <RouterLink
        to="/events/new"
        class="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
      >
        New event
      </RouterLink>
    </div>

    <p v-if="loading" class="text-gray-500">Loading events...</p>
    <p v-else-if="error" class="text-red-600">{{ error }}</p>

    <div v-else class="grid gap-6 md:grid-cols-2">
      <article
        v-for="event in events"
        :key="event.id"
        class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
      >
        <h2 class="text-lg font-semibold text-gray-900">
          <RouterLink :to="`/events/${event.id}`" class="hover:text-indigo-600">
            {{ event.title }}
          </RouterLink>
        </h2>
        <p class="mt-2 line-clamp-3 text-sm text-gray-600">{{ event.description }}</p>
        <p class="mt-4 text-xs text-gray-500">{{ formatDate(event.startsAt) }} · {{ event.location }}</p>
      </article>
    </div>
  </div>
</template>
