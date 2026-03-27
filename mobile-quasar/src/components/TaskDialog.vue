<script setup>
import { computed, reactive, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  task: {
    type: Object,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'save'])

const form = reactive({
  title: '',
  description: '',
  completed: false
})

const isEditing = computed(() => Boolean(props.task?.id))

watch(() => props.task, (value) => {
  form.title = value?.title || ''
  form.description = value?.description || ''
  form.completed = value?.completed || false
}, { immediate: true, deep: true })

function closeDialog() {
  emit('update:modelValue', false)
}

function submit() {
  emit('save', {
    title: form.title,
    description: form.description,
    completed: form.completed
  })
}
</script>

<template>
  <q-dialog :model-value="modelValue" @update:model-value="emit('update:modelValue', $event)">
    <q-card style="min-width: 320px; width: 100%; max-width: 560px;">
      <q-card-section>
        <div class="text-h6">{{ isEditing ? 'Editar task' : 'Nueva task' }}</div>
      </q-card-section>

      <q-card-section>
        <q-form class="q-gutter-md" @submit.prevent="submit">
          <q-input
            v-model="form.title"
            label="Título"
            filled
            lazy-rules
            :rules="[(val) => !!val && val.trim().length >= 3 || 'Introduce al menos 3 caracteres']"
          />

          <q-input
            v-model="form.description"
            label="Descripción"
            type="textarea"
            autogrow
            filled
          />

          <q-checkbox v-model="form.completed" label="Completada" />

          <div class="row justify-end q-gutter-sm">
            <q-btn flat label="Cancelar" @click="closeDialog" />
            <q-btn color="primary" :loading="loading" type="submit" :label="isEditing ? 'Guardar cambios' : 'Crear task'" />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
