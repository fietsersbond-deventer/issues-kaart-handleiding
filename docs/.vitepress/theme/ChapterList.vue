<script setup lang="ts">
import { useData, withBase } from "vitepress";

const { page, theme } = useData();
</script>

<template>
  <nav v-if="page.relativePath === 'index.md'" class="vp-doc">
    <h2>Hoofdstukken</h2>
    <ul>
      <li v-for="{ text, link } in theme.sidebar.slice(1)" :key="link">
        <a :href="withBase(link)">{{ text }}</a>
      </li>
    </ul>
  </nav>
</template>
