<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'stores/auth'

const router = useRouter()
const auth = useAuthStore()

onMounted(async () => {
  if (!auth.ready) {
    await auth.hydrate()
  }

  await router.replace(auth.isAuthenticated ? '/tasks' : '/login')
})
</script>

<template>
  <q-page class="row items-center justify-center">
    <q-spinner color="primary" size="42px" />
  </q-page>
</template>
