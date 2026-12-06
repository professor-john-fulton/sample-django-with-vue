<script setup>
import { ref, onMounted } from 'vue'

const events = ref([])
const loading = ref(true)
const error = ref(null)

async function fetchEvents() {
  loading.value = true
  error.value = null

  try {
    const response = await fetch('/api/events/')

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }

    events.value = await response.json()

  } catch (err) {
    error.value = err.message
    events.value = []

  } finally {
    loading.value = false
  }
}

onMounted(fetchEvents)
</script>

<template>
  <section>
    <h2>Events</h2>

    <p v-if="loading">Loading events...</p>

    <div v-else-if="error">
      <p>Error loading events: {{ error }}</p>

      <button type="button" @click="fetchEvents">
        Try Again
      </button>
    </div>

    <p v-else-if="events.length === 0">
      No events found.
    </p>

    <ul v-else>
      <li v-for="event in events" :key="event.id">
        <RouterLink :to="`/events/${event.id}`">
          {{ event.title }}
        </RouterLink>
        <span> - {{ event.location }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
h2 {
  color: #2563eb;
}

section {
  padding: 10px 0;
}

li {
  margin-bottom: 10px;
}
</style>