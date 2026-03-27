<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'stores/auth'

const router = useRouter()
const $q = useQuasar()
const auth = useAuthStore()

const form = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: ''
})

async function submit() {
  if (form.password !== form.confirmPassword) {
    $q.notify({ type: 'negative', message: 'Las contraseñas no coinciden' })
    return
  }

  try {
    await auth.register(form)
    $q.notify({ type: 'positive', message: 'Cuenta creada' })
    await router.replace('/tasks')
  } catch (error) {
  console.error(error)

  const apiError =
    error?.response?.data?.statusMessage ||
    error?.response?.data?.message ||
    error?.message ||
    'No se pudo crear la cuenta'

  $q.notify({
    type: 'negative',
    message: apiError
  })
  }
}
</script>

<template>
  <div class="auth-shell">
    <q-card flat bordered class="auth-card">
      <q-card-section class="text-center">
        <div class="text-overline text-primary">App móvil</div>
        <div class="text-h5 text-weight-bold">Crear cuenta</div>
        <div class="text-caption text-grey-7">Regístrate para usar la app</div>
      </q-card-section>

      <q-card-section>
        <q-form class="q-gutter-md" @submit.prevent="submit">
          <q-input v-model="form.name" label="Nombre" filled lazy-rules
            :rules="[(val) => !!val || 'Introduce tu nombre']" />

          <q-input v-model="form.email" type="email" label="Email" filled lazy-rules :rules="[
            (val) => !!val || 'Introduce tu email',
            (val) => /.+@.+\..+/.test(val) || 'Introduce un email válido'
          ]" />

          <q-input v-model="form.password" type="password" label="Contraseña" filled lazy-rules
            :rules="[(val) => !!val && val.length >= 6 || 'Mínimo 6 caracteres']" />

          <q-input v-model="form.confirmPassword" type="password" label="Confirmar contraseña" filled lazy-rules
            :rules="[(val) => !!val && val.length >= 6 || 'Mínimo 6 caracteres']" />

          <q-btn color="primary" class="full-width" type="submit" :loading="auth.loading" label="Crear cuenta" />
        </q-form>
      </q-card-section>

      <q-separator />

      <q-card-actions align="center">
        <q-btn flat color="primary" to="/login" label="Ya tengo cuenta" />
      </q-card-actions>
    </q-card>
  </div>
</template>