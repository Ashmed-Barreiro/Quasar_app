<script setup>
import { reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'stores/auth'

const router = useRouter()
const route = useRoute()
const $q = useQuasar()
const auth = useAuthStore()

const form = reactive({
  email: '',
  password: ''
})

async function submit() {
  try {
    await auth.login(form)
    $q.notify({ type: 'positive', message: 'Sesión iniciada' })
    await router.replace(route.query.redirect || '/tasks')
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error?.response?.data?.statusMessage || 'No se pudo iniciar sesión'
    })
  }
}
</script>

<template>
  <div class="auth-shell">
    <q-card flat bordered class="auth-card">
      <q-card-section class="text-center">
        <div class="text-overline text-primary">App móvil</div>
        <div class="text-h5 text-weight-bold">Iniciar sesión</div>
        <div class="text-caption text-grey-7">Accede a tus tasks desde el móvil</div>
      </q-card-section>

      <q-card-section>
        <q-form class="q-gutter-md" @submit.prevent="submit">
          <q-input v-model="form.email" type="email" label="Email" filled lazy-rules :rules="[(val) => !!val || 'Introduce tu email']" />
          <q-input v-model="form.password" type="password" label="Contraseña" filled lazy-rules :rules="[(val) => !!val || 'Introduce tu contraseña']" />
          <q-btn color="primary" class="full-width" type="submit" :loading="auth.loading" label="Entrar" />
        </q-form>
      </q-card-section>

      <q-separator />

      <q-card-actions align="center">
        <q-btn flat color="primary" to="/register" label="Crear cuenta" />
      </q-card-actions>
    </q-card>
  </div>
</template>
