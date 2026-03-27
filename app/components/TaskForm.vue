<script setup>
import { taskSchema } from '~~/shared/schemas/task'

const props = defineProps({
  initialData: {
    type: Object,
    default: null
  },
  submitLabel: {
    type: String,
    default: 'Guardar'
  },
  loading: {
    type: Boolean,
    default: false
  },
  showCancel: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['submit', 'cancel'])

const state = reactive({
  title: '',
  description: '',
  completed: false
})

function syncState() {
  state.title = props.initialData?.title ?? ''
  state.description = props.initialData?.description ?? ''
  state.completed = props.initialData?.completed ?? false
}

watch(() => props.initialData, syncState, { immediate: true, deep: true })

function onSubmit(event) {
  emit('submit', event.data)
}
</script>

<template>
  <UForm :schema="taskSchema" :state="state" class="space-y-4" @submit="onSubmit">
    <UFormField label="Título" name="title">
      <UInput v-model="state.title" placeholder="Ej: Preparar entrega" class="w-full" />
    </UFormField>

    <UFormField label="Descripción" name="description">
      <UTextarea
        v-model="state.description"
        placeholder="Añade una descripción breve"
        :rows="4"
        class="w-full"
      />
    </UFormField>

    <UCheckbox
      v-model="state.completed"
      label="Marcar como completada"
      description="Puedes cambiar este estado más tarde."
    />

    <div class="flex flex-wrap gap-3 pt-2">
      <UButton type="submit" :loading="loading">
        {{ submitLabel }}
      </UButton>

      <UButton
        v-if="showCancel"
        type="button"
        color="neutral"
        variant="outline"
        @click="emit('cancel')"
      >
        Cancelar
      </UButton>
    </div>
  </UForm>
</template>