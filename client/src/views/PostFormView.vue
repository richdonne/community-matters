<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '@/api/client';

const route = useRoute();
const router = useRouter();
const isEdit = computed(() => route.name === 'post-edit');

const title = ref('');
const content = ref('');
const published = ref(true);
const loading = ref(false);
const error = ref('');

onMounted(async () => {
  if (!isEdit.value) return;

  try {
    const response = await api.posts.get(Number(route.params.id));
    title.value = response.post.title;
    content.value = response.post.content;
    published.value = response.post.published;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load post';
  }
});

async function handleSubmit() {
  loading.value = true;
  error.value = '';

  try {
    if (isEdit.value) {
      await api.posts.update(Number(route.params.id), { title: title.value, content: content.value, published: published.value });
      await router.push(`/posts/${route.params.id}`);
    } else {
      const response = await api.posts.create({ title: title.value, content: content.value, published: published.value });
      await router.push(`/posts/${response.post.id}`);
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to save post';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="text-2xl font-bold text-gray-900">{{ isEdit ? 'Edit post' : 'Create post' }}</h1>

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
        <label for="content" class="block text-sm font-medium text-gray-700">Content</label>
        <textarea
          id="content"
          v-model="content"
          rows="8"
          required
          class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <label class="flex items-center gap-2 text-sm text-gray-700">
        <input v-model="published" type="checkbox" class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
        Published
      </label>

      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

      <button
        type="submit"
        :disabled="loading"
        class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
      >
        {{ loading ? 'Saving...' : 'Save post' }}
      </button>
    </form>
  </div>
</template>
