<script setup>
definePageMeta({
  middleware: 'auth'
})

const toast = useToast()
const { user, clear } = useUserSession()

const editingTask = ref(null)
const formKey = ref(0)
const saving = ref(false)

const { data: tasks, refresh, status } = await useFetch('/api/tasks', {
  default: () => []
})

async function createTask(payload) {
  saving.value = true

  try {
    await $fetch('/api/tasks', {
      method: 'POST',
      body: payload
    })

    toast.add({
      title: 'Task creada',
      description: 'El registro se ha guardado correctamente'
    })

    formKey.value += 1
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Error al crear',
      description: 'No se pudo guardar la task',
      color: 'error'
    })
  } finally {
    saving.value = false
  }
}

async function updateTask(payload) {
  if (!editingTask.value) {
    return
  }

  saving.value = true

  try {
    await $fetch(`/api/tasks/${editingTask.value.id}`, {
      method: 'PUT',
      body: payload
    })

    toast.add({
      title: 'Task actualizada',
      description: 'Los cambios se han guardado correctamente'
    })

    editingTask.value = null
    formKey.value += 1
    await refresh()
  } catch (error) {
    toast.add({
      title: 'Error al actualizar',
      description: 'No se pudo actualizar la task',
      color: 'error'
    })
  } finally {
    saving.value = false
  }
}

async function deleteTask(id) {
  try {
    await $fetch(`/api/tasks/${id}`, {
      method: 'DELETE'
    })

    if (editingTask.value?.id === id) {
      editingTask.value = null
      formKey.value += 1
    }

    toast.add({
      title: 'Task eliminada',
      description: 'El registro se ha eliminado correctamente'
    })

    await refresh()
  } catch (error) {
    toast.add({
      title: 'Error al eliminar',
      description: 'No se pudo eliminar la task',
      color: 'error'
    })
  }
}

function startEdit(task) {
  editingTask.value = { ...task }
}

function cancelEdit() {
  editingTask.value = null
  formKey.value += 1
}

async function logout() {
  await clear()
  await navigateTo('/login')
}
</script>

<template>
  <main class="min-h-screen bg-neutral-50 px-6 py-10">
    <div class="mx-auto max-w-6xl space-y-8">
      <header class="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="text-sm text-neutral-500">Dashboard protegido</p>
          <h1 class="text-2xl font-bold">Gestión de tasks</h1>
          <p class="mt-1 text-sm text-neutral-600">
            Usuario actual: {{ user?.name }} ({{ user?.email }})
          </p>
        </div>

        <div class="flex flex-wrap gap-3">
          <UButton color="neutral" variant="outline" to="/">
            Inicio
          </UButton>
          <UButton color="neutral" variant="outline" @click="logout">
            Cerrar sesión
          </UButton>
        </div>
      </header>

      <section class="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        <div class="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div class="mb-4">
            <h2 class="text-lg font-semibold">
              {{ editingTask ? 'Editar task' : 'Nueva task' }}
            </h2>
            <p class="text-sm text-neutral-600">
              {{ editingTask ? 'Actualiza el registro seleccionado.' : 'Crea un nuevo registro para tu usuario.' }}
            </p>
          </div>

          <TaskForm
            :key="editingTask ? `edit-${editingTask.id}` : `create-${formKey}`"
            :initial-data="editingTask"
            :submit-label="editingTask ? 'Actualizar task' : 'Crear task'"
            :loading="saving"
            :show-cancel="Boolean(editingTask)"
            @submit="editingTask ? updateTask($event) : createTask($event)"
            @cancel="cancelEdit"
          />
        </div>

        <div class="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div class="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 class="text-lg font-semibold">Tus tasks</h2>
              <p class="text-sm text-neutral-600">
                Solo ves los registros asociados a tu sesión.
              </p>
            </div>

            <UButton color="neutral" variant="outline" @click="refresh">
              Recargar
            </UButton>
          </div>

          <div v-if="status === 'pending'" class="py-12 text-center text-sm text-neutral-500">
            Cargando tasks...
          </div>

          <div v-else-if="!tasks.length" class="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500">
            Aún no tienes tasks. Crea la primera desde el formulario.
          </div>

          <div v-else class="space-y-4">
            <article
              v-for="task in tasks"
              :key="task.id"
              class="rounded-xl border border-neutral-200 p-4 transition hover:border-primary/40"
            >
              <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <h3 class="text-base font-semibold">
                      {{ task.title }}
                    </h3>
                    <span
                      class="rounded-full px-2 py-1 text-xs font-medium"
                      :class="task.completed
                        ? 'bg-green-100 text-green-700'
                        : 'bg-amber-100 text-amber-700'"
                    >
                      {{ task.completed ? 'Completada' : 'Pendiente' }}
                    </span>
                  </div>

                  <p class="mt-2 whitespace-pre-wrap text-sm text-neutral-600">
                    {{ task.description || 'Sin descripción.' }}
                  </p>

                  <p class="mt-3 text-xs text-neutral-400">
                    ID: {{ task.id }} · Creada: {{ task.createdAt || 'sin fecha' }}
                  </p>
                </div>

                <div class="flex shrink-0 flex-wrap gap-2">
                  <UButton size="sm" color="neutral" variant="outline" @click="startEdit(task)">
                    Editar
                  </UButton>
                  <UButton size="sm" color="error" variant="outline" @click="deleteTask(task.id)">
                    Eliminar
                  </UButton>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>