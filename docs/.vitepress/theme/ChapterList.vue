<script setup lang="ts">
import { useData, withBase, type DefaultTheme } from "vitepress";

const { page, theme } = useData<DefaultTheme.Config>();
</script>

<template>
  <nav v-if="page.relativePath === 'index.md'" class="vp-doc">
    <h2>Hoofdstukken</h2>
    <ul>
      <li
        v-for="{ text, link, items } in (
          theme.sidebar as DefaultTheme.SidebarItem[]
        ).slice(1)"
        :key="text"
      >
        <a v-if="link" :href="withBase(link)">{{ text }}</a>
        <template v-else>
          {{ text }}
          <ul>
            <li v-for="chapter in items" :key="chapter.link">
              <a :href="withBase(chapter.link!)">{{ chapter.text }}</a>
            </li>
          </ul>
        </template>
      </li>
    </ul>
  </nav>
</template>
