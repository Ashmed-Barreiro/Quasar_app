<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'stores/auth'

const leftDrawerOpen = ref(false)
const router = useRouter()
const auth = useAuthStore()

const links = computed(() => {
  const items = [
    { title: 'Mis tasks', icon: 'task', to: '/tasks' }
  ]

  return auth.isAuthenticated ? items : []
})

async function handleLogout() {
  await auth.logout()
  await router.push('/login')
}
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="leftDrawerOpen = !leftDrawerOpen" />
        <q-toolbar-title>Tasks App</q-toolbar-title>
        <q-space />
        <q-btn v-if="auth.isAuthenticated" flat dense icon="logout" @click="handleLogout" />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item-label header>Menú</q-item-label>

        <q-item v-for="link in links" :key="link.to" clickable :to="link.to" exact>
          <q-item-section avatar>
            <q-icon :name="link.icon" />
          </q-item-section>
          <q-item-section>
            <q-item-label>{{ link.title }}</q-item-label>
          </q-item-section>
        </q-item>

        <q-item v-if="!auth.isAuthenticated" clickable to="/login">
          <q-item-section avatar><q-icon name="login" /></q-item-section>
          <q-item-section><q-item-label>Iniciar sesión</q-item-label></q-item-section>
        </q-item>

        <q-item v-if="!auth.isAuthenticated" clickable to="/register">
          <q-item-section avatar><q-icon name="person_add" /></q-item-section>
          <q-item-section><q-item-label>Crear cuenta</q-item-label></q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
