<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, type Post } from '@/api/client';

const posts = ref<Post[]>([]);
const loading = ref(true);
const error = ref('');

onMounted(async () => {
  try {
    const response = await api.admin.posts();
    posts.value = response.posts;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load posts';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-900">Posts</h1>
    <p class="mt-2 text-sm text-gray-600">All posts including unpublished.</p>

    <p v-if="loading" class="mt-6 text-gray-500">Loading posts...</p>
    <p v-else-if="error" class="mt-6 text-red-600">{{ error }}</p>

    <div v-else class="mt-8 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Title</th>
            <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Author</th>
            <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Status</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr v-for="post in posts" :key="post.id">
            <td class="px-4 py-3 text-sm">
              <RouterLink :to="`/posts/${post.id}`" class="font-medium text-indigo-600 hover:text-indigo-500">
                {{ post.title }}
              </RouterLink>
            </td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ post.author.name }}</td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ post.published ? 'Published' : 'Draft' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
