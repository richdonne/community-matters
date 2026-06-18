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
    const response = await api.admin.events();
    events.value = response.events;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load events';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-900">Events</h1>
    <p class="mt-2 text-sm text-gray-600">All scheduled community events.</p>

    <p v-if="loading" class="mt-6 text-gray-500">Loading events...</p>
    <p v-else-if="error" class="mt-6 text-red-600">{{ error }}</p>

    <div v-else class="mt-8 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Title</th>
            <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">When</th>
            <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Location</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr v-for="event in events" :key="event.id">
            <td class="px-4 py-3 text-sm">
              <RouterLink :to="`/events/${event.id}`" class="font-medium text-indigo-600 hover:text-indigo-500">
                {{ event.title }}
              </RouterLink>
            </td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ formatDate(event.startsAt) }}</td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ event.location }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
