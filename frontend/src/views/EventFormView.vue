<script setup>
import { computed, reactive, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'

const route = useRoute()
const router = useRouter()

const isEditing = computed(() => route.name === 'event-edit')

const event = reactive({
  title: '',
  description: '',
  event_date: '',
  location: ''
})

async function loadEvent(id) {
  try {
    const response = await fetch(`/api/events/${id}/`)

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }

    const data = await response.json()

    event.title = data.title
    event.description = data.description
    event.location = data.location

    // Convert the API timestamp to the browser's local date and time
    const date = new Date(data.event_date)
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    )

    event.event_date = localDate.toISOString().slice(0, 16)

  } catch (error) {
    console.error('Error loading event:', error)
    alert(`Failed to load event: ${error.message}`)
  }
}

watch(
  () => [route.name, route.params.id],
  ([name, id]) => {
    if (name === 'event-edit' && id) {
      loadEvent(id)
    }
  },
  { immediate: true }
)

async function handleSubmit() {
  try {
    const editing = isEditing.value

    const url = editing
      ? `/api/events/${route.params.id}/`
      : '/api/events/'

    const method = editing ? 'PUT' : 'POST'

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ...event,
        event_date: new Date(event.event_date).toISOString()
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }

    const savedEvent = await response.json()

    alert(
      editing
        ? 'Event updated successfully!'
        : 'Event created successfully!'
    )

    await router.push(`/events/${savedEvent.id}`)

  } catch (error) {
    console.error('Error saving event:', error)
    alert(`Failed to save event: ${error.message}`)
  }
}


</script>

<template>
  <section>
    <h2>{{ isEditing ? 'Edit Event' : 'Create Event' }}</h2>

    <form @submit.prevent="handleSubmit">
      <div>
        <label for="title">Title</label>
        <input id="title" v-model="event.title" type="text" required />
      </div>

      <div>
        <label for="description">Description</label>
        <textarea id="description" v-model="event.description"></textarea>
      </div>

      <div>
        <label for="event_date">Event Date</label>
        <input
          id="event_date"
          v-model="event.event_date"
          type="datetime-local"
          required
        />
      </div>

      <div>
        <label for="location">Location</label>
        <input id="location" v-model="event.location" type="text" required />
      </div>

      <button type="submit">
        {{ isEditing ? 'Update Event' : 'Create Event' }}
      </button>

      <RouterLink to="/events">Cancel</RouterLink>
    </form>
  </section>
</template>

<style scoped>
form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 500px;
}

form div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

input,
textarea {
  padding: 8px;
  font: inherit;
}

button {
  padding: 10px;
  cursor: pointer;
}
</style>