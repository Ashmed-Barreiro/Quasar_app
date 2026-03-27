<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'stores/auth'
import { useTasksStore } from 'stores/tasks'
import TaskDialog from 'components/TaskDialog.vue'

const $q = useQuasar()
const router = useRouter()
const auth = useAuthStore()
const tasksStore = useTasksStore()

const dialogOpen = ref(false)
const dialogLoading = ref(false)
const selectedTask = ref(null)

const tasks = computed(() => tasksStore.items)

onMounted(async () => {
  if (!auth.ready) {
    await auth.hydrate()
  }

  if (!auth.isAuthenticated) {
    await router.replace('/login')
    return
  }

  if (!tasksStore.items.length) {
    await loadTasks()
  }
})

async function loadTasks() {
  try {
    await tasksStore.fetchTasks()
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error?.response?.data?.statusMessage || 'No se pudieron cargar las tasks'
    })
  }
}

function openCreateDialog() {
  selectedTask.value = null
  dialogOpen.value = true
}

function openEditDialog(task) {
  selectedTask.value = { ...task }
  dialogOpen.value = true
}

async function saveTask(payload) {
  dialogLoading.value = true

  try {
    if (selectedTask.value?.id) {
      await tasksStore.updateTask(selectedTask.value.id, payload)
      $q.notify({ type: 'positive', message: 'Task actualizada' })
    } else {
      await tasksStore.createTask(payload)
      $q.notify({ type: 'positive', message: 'Task creada' })
    }

    dialogOpen.value = false
    selectedTask.value = null
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error?.response?.data?.statusMessage || 'No se pudo guardar la task'
    })
  } finally {
    dialogLoading.value = false
  }
}

function confirmDelete(task) {
  $q.dialog({
    title: 'Eliminar task',
    message: `¿Seguro que quieres eliminar "${task.title}"?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await tasksStore.deleteTask(task.id)
      $q.notify({ type: 'positive', message: 'Task eliminada' })
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: error?.response?.data?.statusMessage || 'No se pudo eliminar la task'
      })
    }
  })
}

async function handleRefresh(done) {
  await loadTasks()
  done()
}
</script>

<template>
  <q-page padding>
    <div class="row items-center q-col-gutter-md q-mb-md">
      <div class="col-12 col-sm">
        <div class="text-h5">Mis tasks</div>
        <div class="text-caption text-grey-7">
          {{ auth.user?.name }} · {{ auth.user?.email }}
        </div>
      </div>
      <div class="col-12 col-sm-auto row q-gutter-sm">
        <q-btn color="primary" icon="add" label="Nueva" @click="openCreateDialog" />
        <q-btn flat icon="refresh" label="Recargar" :loading="tasksStore.loading" @click="loadTasks" />
      </div>
    </div>

    <q-pull-to-refresh @refresh="handleRefresh">
      <div v-if="tasksStore.loading && !tasks.length" class="column items-center q-py-xl">
        <q-spinner color="primary" size="42px" />
      </div>

      <div v-else-if="!tasks.length" class="q-pa-lg text-center text-grey-7">
        Aún no tienes tasks. Crea la primera desde el botón superior.
      </div>

      <div v-else class="column q-gutter-md">
        <q-card v-for="task in tasks" :key="task.id" flat bordered>
          <q-card-section class="row items-start no-wrap q-col-gutter-md">
            <div class="col">
              <div class="row items-center q-gutter-sm">
                <div class="text-subtitle1 text-weight-medium">{{ task.title }}</div>
                <q-badge :color="task.completed ? 'positive' : 'warning'" text-color="white">
                  {{ task.completed ? 'Completada' : 'Pendiente' }}
                </q-badge>
              </div>
              <div class="text-body2 text-grey-7 q-mt-sm">{{ task.description || 'Sin descripción' }}</div>
              <div class="text-caption text-grey-6 q-mt-sm">Creada: {{ task.createdAt }}</div>
            </div>
          </q-card-section>
          <q-separator />
          <q-card-actions align="right">
            <q-btn flat color="primary" icon="edit" label="Editar" @click="openEditDialog(task)" />
            <q-btn flat color="negative" icon="delete" label="Eliminar" @click="confirmDelete(task)" />
          </q-card-actions>
        </q-card>
      </div>
    </q-pull-to-refresh>

    <TaskDialog
      v-model="dialogOpen"
      :task="selectedTask"
      :loading="dialogLoading"
      @save="saveTask"
    />
  </q-page>
</template>
