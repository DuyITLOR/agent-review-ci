<script setup lang="ts">
defineProps<{
  title?: string;
}>();
</script>

<template>
  <div class="item">
    <header v-if="title">
      {{ title }}
    </header>
    <main>
      <slot />
    </main>
  </div>
</template>

<style scoped>
.item {
  @apply mx-auto my-2 w-full overflow-hidden rounded-lg;

  html.dark & {
    --un-shadow-color: #111;
  }

  header,
  main {
    @apply w-full text-[18px];
    padding: 0.5rem 1rem;
  }
  header {
    @apply text-white;
    background: var(--frankfurt-toned);
  }
  main {
    @apply bg-[#e9e9f3];

    html.dark & {
      background: #444;
    }
  }
}
</style>
