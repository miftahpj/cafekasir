<template>
  <NuxtPage />
</template>

<script setup lang="ts">
useHead({
  titleTemplate: (title) => title ? `${title} — Café POS` : 'Café POS',
  meta: [
    { name: 'description', content: 'Café Point of Sale System' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
  ],
  link: [
    {
      rel: 'preconnect',
      href: 'https://fonts.googleapis.com',
    },
    {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap',
    },
  ],
})
</script>
