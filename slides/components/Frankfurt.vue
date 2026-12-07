<script setup lang="ts">
import { computed } from "vue";
import Link from "@slidev/client/builtin/Link.vue";

import type { SlideInfoBase } from "@slidev/types";

const sections = computed(() => {
  const result: [string, number[]][] = [];
  let pages: number[] = [];
  let title = "";
  for (let i = 1; i < $slidev.nav.slides.length; i++) {
    const slide = $slidev.nav.slides[i];
    const section = (slide.meta?.slide as SlideInfoBase)?.frontmatter?.section;
    if (section && section != title) {
      if (pages.length > 0) result.push([title, pages]);
      pages = [];
      title = section;
    }
    pages.push(i);
  }
  result.push([title, pages]);
  return result;
});
</script>

<template>
  <header
    class="absolute top-0 right-0 left-0 -mx-4 flex bg-[var(--frankfurt-muted)] px-4 text-sm"
  >
    <div
      v-for="(sec, i) in sections"
      class="flex-1 px-3 py-1"
      :class="
        sec[1].includes($slidev.nav.currentPage - 1)
          ? 'text-white'
          : 'text-stone'
      "
      :key="i"
    >
      <div>{{ sec[0] || "&emsp;" }}</div>
      <div class="leading-3">
        <Link v-for="p in sec[1]" :key="p" :to="p + 1" class="color-unset">
          <span
            v-if="$slidev.nav.currentPage == p + 1"
            class="page-indicator bg-white"
          />
          <span v-else class="page-indicator" />
        </Link>
      </div>
    </div>
  </header>
</template>

<style>
span.page-indicator {
  @apply border-0.5 mx-0.5 inline-block size-2 rounded-full border;
}
</style>
