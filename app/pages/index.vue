<script setup>
const { loggedIn, user, clear, ready } = useUserSession()

async function logout() {
  await clear()
  await navigateTo('/login')
}
</script>

<template>
  <main class="min-h-screen bg-neutral-50 text-neutral-900">
    <div class="mx-auto flex min-h-screen max-w-5xl flex-col justify-center gap-8 px-6 py-16">
      <div class="space-y-4">
        <p class="text-sm font-medium uppercase tracking-[0.2em] text-primary">
          Gestión personal
        </p>
        <h1 class="text-4xl font-bold tracking-tight sm:text-5xl">
  Ten todo más ordenado en un solo lugar
</h1>
      </div>

      <div v-if="ready" class="flex flex-wrap gap-3">
        <template v-if="loggedIn">
          <UButton to="/dashboard" trailing-icon="i-lucide-arrow-right">
            Ir al panel
          </UButton>
          <UButton color="neutral" variant="outline" @click="logout">
            Cerrar sesión
          </UButton>
          <span class="flex items-center text-sm text-neutral-600">
            Sesión activa: {{ user?.name }} ({{ user?.email }})
          </span>
        </template>

        <template v-else>
          <UButton to="/login" trailing-icon="i-lucide-arrow-right">
            Iniciar sesión
          </UButton>
          <UButton to="/register" color="neutral" variant="outline">
            Crear cuenta
          </UButton>
        </template>
      </div>
    </div>
  </main>
</template>