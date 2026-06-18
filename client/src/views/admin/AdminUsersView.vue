<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { api, type User } from '@/api/client';

const users = ref<User[]>([]);
const loading = ref(true);
const error = ref('');
const savingId = ref<number | null>(null);

async function loadUsers() {
  loading.value = true;
  error.value = '';
  try {
    const response = await api.admin.users();
    users.value = response.users;
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load users';
  } finally {
    loading.value = false;
  }
}

async function updateRole(user: User, role: 'USER' | 'ADMIN') {
  savingId.value = user.id;
  try {
    const response = await api.admin.updateUserRole(user.id, role);
    users.value = users.value.map((item) => (item.id === user.id ? response.user : item));
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to update role';
  } finally {
    savingId.value = null;
  }
}

onMounted(loadUsers);
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-gray-900">Users</h1>
    <p class="mt-2 text-sm text-gray-600">Manage community member roles.</p>

    <p v-if="loading" class="mt-6 text-gray-500">Loading users...</p>
    <p v-else-if="error" class="mt-6 text-red-600">{{ error }}</p>

    <div v-else class="mt-8 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Name</th>
            <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Email</th>
            <th class="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">Role</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr v-for="user in users" :key="user.id">
            <td class="px-4 py-3 text-sm text-gray-900">{{ user.name }}</td>
            <td class="px-4 py-3 text-sm text-gray-600">{{ user.email }}</td>
            <td class="px-4 py-3">
              <select
                :value="user.role"
                :disabled="savingId === user.id"
                class="rounded-md border border-gray-300 px-2 py-1 text-sm"
                @change="updateRole(user, ($event.target as HTMLSelectElement).value as 'USER' | 'ADMIN')"
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
