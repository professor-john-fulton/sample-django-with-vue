<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'

const route = useRoute()
const router = useRouter()

const event = ref(null)
const loading = ref(true)
const error = ref(null)

async function fetchEvent(id) {
  loading.value = true
  error.value = null
  event.value = null

  try {
    const response = await fetch(`/api/events/${id}/`)

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }

    event.value = await response.json()

  } catch (err) {
    error.value = err.message

  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.id,
  (id) => fetchEvent(id),
  { immediate: true }
)

async function deleteEvent() {
  if (!event.value) return

  const confirmed = confirm(
    `Are you sure you want to delete "${event.value.title}"?`
  )

  if (!confirmed) return

  try {
    const response = await fetch(
      `/api/events/${event.value.id}/`,
      {
        method: 'DELETE'
      }
    )

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }

    alert('Event deleted successfully!')

    await router.push('/events')

  } catch (err) {
    console.error('Error deleting event:', err)
    alert(`Failed to delete event: ${err.message}`)
  }
}

</script>

<template>
  <section>
    <h2>Event Details</h2>

    <p v-if="loading">Loading event...</p>

    <p v-else-if="error">
      Error loading event: {{ error }}
    </p>

    <div v-else-if="event">
      <h3>{{ event.title }}</h3>

      <p>
        <strong>Description:</strong>
        {{ event.description }}
      </p>

      <p>
        <strong>Date:</strong>
        {{ new Date(event.event_date).toLocaleString() }}
      </p>

      <p>
        <strong>Location:</strong>
        {{ event.location }}
      </p>

      <RouterLink :to="`/events/${event.id}/edit`">
        Edit Event
      </RouterLink>

      <button
        type="button"
        class="delete-button"
        @click="deleteEvent"
      >
        Delete Event
      </button>

    </div>

    <p>
      <RouterLink to="/events">Back to Events</RouterLink>
    </p>
  </section>
</template>

<style scoped>
h2 {
  color: #2563eb;
}

section {
  padding: 10px 0;
}

p {
  margin-bottom: 12px;
}

.delete-button {
  margin-left: 15px;
  padding: 8px 12px;
  background-color: #dc2626;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.delete-button:hover {
  background-color: #b91c1c;
}

</style>