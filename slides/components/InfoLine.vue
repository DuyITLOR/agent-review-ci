<script setup lang="ts">
import SlidesTotal from "@slidev/client/builtin/SlidesTotal.vue";
</script>

<template>
  <footer class="absolute right-0 bottom-0 left-0 flex text-center text-white">
    <div class="flex-1 bg-[var(--frankfurt-muted)] p-1">
      {{ $slidev.configs.author || "" }}
    </div>
    <div class="flex-1 bg-[var(--frankfurt-toned)] p-1">
      {{ $slidev.configs.title || "" }}
    </div>
    <div class="flex-1 bg-[var(--frankfurt-primary)] p-1">
      <div class="float-right">
        {{ $slidev.nav.currentPage }} /
        <SlidesTotal />
      </div>
      {{ $slidev.configs.date || new Date().toLocaleDateString("vi-VN") }}
    </div>
  </footer>
</template>
