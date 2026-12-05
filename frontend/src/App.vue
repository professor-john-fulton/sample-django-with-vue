<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app-container">
    <header>
      <h1>Event Management</h1>

      <nav>
        <RouterLink to="/events">Events</RouterLink>
        <RouterLink to="/events/new">Create Event</RouterLink>
      </nav>
    </header>

    <main>
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

header {
  margin-bottom: 30px;
}

nav {
  display: flex;
  gap: 20px;
}

nav a {
  color: #2563eb;
  text-decoration: none;
}

nav a.router-link-active {
  font-weight: bold;
}

main {
  margin-top: 20px;
}
</style>
