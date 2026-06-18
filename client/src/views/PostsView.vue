<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { api, type Post } from '@/api/client';

const posts = ref<Post[]>([]);
const loading = ref(true);
const error = ref('');

onMounted(async () => {
  try {
    const response = await api.posts.list();
    posts.value = response.posts;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load posts';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <div class="mb-8 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Posts</h1>
        <p class="mt-1 text-sm text-gray-600">Latest community updates</p>
      </div>
      <RouterLink
        to="/posts/new"
        class="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
      >
        New post
      </RouterLink>
    </div>

    <p v-if="loading" class="text-gray-500">Loading posts...</p>
    <p v-else-if="error" class="text-red-600">{{ error }}</p>

    <div v-else class="grid gap-6 md:grid-cols-2">
      <article
        v-for="post in posts"
        :key="post.id"
        class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
      >
        <h2 class="text-lg font-semibold text-gray-900">
          <RouterLink :to="`/posts/${post.id}`" class="hover:text-indigo-600">
            {{ post.title }}
          </RouterLink>
        </h2>
        <p class="mt-2 line-clamp-3 text-sm text-gray-600">{{ post.content }}</p>
        <p class="mt-4 text-xs text-gray-500">By {{ post.author.name }}</p>
      </article>
    </div>
  </div>
</template>
