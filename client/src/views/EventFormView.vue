<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '@/api/client';

const route = useRoute();
const router = useRouter();
const isEdit = computed(() => route.name === 'event-edit');

const title = ref('');
const description = ref('');
const startsAt = ref('');
const location = ref('');
const loading = ref(false);
const error = ref('');

onMounted(async () => {
  if (!isEdit.value) return;

  try {
    const response = await api.events.get(Number(route.params.id));
    title.value = response.event.title;
    description.value = response.event.description;
    startsAt.value = response.event.startsAt.slice(0, 16);
    location.value = response.event.location;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load event';
  }
});

async function handleSubmit() {
  loading.value = true;
  error.value = '';

  try {
    const payload = {
      title: title.value,
      description: description.value,
      startsAt: new Date(startsAt.value).toISOString(),
      location: location.value,
    };

    if (isEdit.value) {
      await api.events.update(Number(route.params.id), payload);
      await router.push(`/events/${route.params.id}`);
    } else {
      const response = await api.events.create(payload);
      await router.push(`/events/${response.event.id}`);
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to save event';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="text-2xl font-bold text-gray-900">{{ isEdit ? 'Edit event' : 'Create event' }}</h1>

    <form class="mt-8 space-y-6" @submit.prevent="handleSubmit">
      <div>
        <label for="title" class="block text-sm font-medium text-gray-700">Title</label>
        <input
          id="title"
          v-model="title"
          type="text"
          required
          class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          id="description"
          v-model="description"
          rows="6"
          required
          class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label for="startsAt" class="block text-sm font-medium text-gray-700">Starts at</label>
        <input
          id="startsAt"
          v-model="startsAt"
          type="datetime-local"
          required
          class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label for="location" class="block text-sm font-medium text-gray-700">Location</label>
        <input
          id="location"
          v-model="location"
          type="text"
          required
          class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

      <button
        type="submit"
        :disabled="loading"
        class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
      >
        {{ loading ? 'Saving...' : 'Save event' }}
      </button>
    </form>
  </div>
</template>
