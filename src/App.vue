<template>
  <v-app>
    <v-navigation-drawer
      v-model="drawer"
      class="bg-blue-grey-darken-4 border-r-0"
      theme="dark"
      permanent
    >
      <div class="pa-6 text-center">
        <v-avatar color="blue-lighten-1" size="56" class="mb-3 elevation-3">
          <v-icon size="32" color="white">mdi-bug-outline</v-icon>
        </v-avatar>
        <h2 class="text-h5 font-weight-black text-white" style="letter-spacing: 0.05em;">
          Bug<span class="text-blue-lighten-2">Flow</span>
        </h2>
        <div class="text-caption text-blue-grey-lighten-2 mt-1">QA Tracking System</div>
      </div>
      
      <v-divider class="mb-4 opacity-20"></v-divider>

      <v-list density="compact" nav class="px-3">
        <v-list-item
          v-for="link in links"
          :key="link.link"
          :to="link.link"
          :prepend-icon="link.icon"
          :title="link.text"
          color="blue-lighten-2"
          rounded="lg"
          class="mb-2 font-weight-medium"
        ></v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-app-bar flat class="bg-white border-b">
      <v-app-bar-nav-icon @click="drawer = !drawer" class="d-md-none"></v-app-bar-nav-icon>
      <v-app-bar-title class="text-subtitle-1 text-blue-grey-darken-2 font-weight-bold">
        Radna površina
      </v-app-bar-title>
      <v-spacer></v-spacer>
      
      <div class="d-flex align-center mr-4">
        <span class="text-subtitle-2 text-blue-grey-darken-1 mr-3 d-none d-sm-block">Jakov Miletić</span>
        <v-avatar color="blue-lighten-5" size="40" class="border">
          <span class="text-blue-darken-2 font-weight-bold">JM</span>
        </v-avatar>
      </div>
    </v-app-bar>

    <v-main class="bg-grey-lighten-4">
      <v-container class="py-8 px-6" fluid>
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const drawer = ref(true)

const links = [
  { link: '/', text: 'Dashboard', icon: 'mdi-view-dashboard-outline' },
  { link: '/projekti', text: 'Projekti', icon: 'mdi-briefcase-outline' },
  { link: '/testeri', text: 'Testeri', icon: 'mdi-account-group-outline' },
  { link: '/test-slucajevi', text: 'Test slučajevi', icon: 'mdi-clipboard-text-outline' },
  { link: '/bugovi', text: 'Bugovi', icon: 'mdi-bug-outline' },
]
</script>