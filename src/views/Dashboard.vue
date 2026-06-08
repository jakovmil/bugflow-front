<template>
  <v-container>
    <v-row class="mb-4">
      <v-col>
        <h1 class="text-h4 font-weight-bold text-blue-grey-darken-3">Dashboard</h1>
        <p class="text-subtitle-1 text-grey-darken-1">Pregled stanja QA Bug Tracker sustava</p>
      </v-col>
    </v-row>

    <v-row v-if="statistika">
      <v-col cols="12" sm="6" md="3">
        <v-card class="elevation-2 rounded-lg pa-5 bg-white">
          <div class="d-flex justify-space-between align-center mb-2">
            <span class="text-subtitle-1 text-grey-darken-1 font-weight-medium">Projekti</span>
            <v-icon color="primary" size="32">mdi-briefcase</v-icon>
          </div>
          <div class="text-h3 font-weight-bold text-blue-grey-darken-4">
            {{ statistika.projekti }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="elevation-2 rounded-lg pa-5 bg-white">
          <div class="d-flex justify-space-between align-center mb-2">
            <span class="text-subtitle-1 text-grey-darken-1 font-weight-medium">Testeri</span>
            <v-icon color="info" size="32">mdi-account-group</v-icon>
          </div>
          <div class="text-h3 font-weight-bold text-blue-grey-darken-4">
            {{ statistika.testeri }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="elevation-2 rounded-lg pa-5 bg-white">
          <div class="d-flex justify-space-between align-center mb-2">
            <span class="text-subtitle-1 text-grey-darken-1 font-weight-medium">Ukupno Bugova</span>
            <v-icon color="warning" size="32">mdi-bug</v-icon>
          </div>
          <div class="text-h3 font-weight-bold text-blue-grey-darken-4">
            {{ statistika.bugovi }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="elevation-2 rounded-lg pa-5 bg-white">
          <div class="d-flex justify-space-between align-center mb-2">
            <span class="text-subtitle-1 text-grey-darken-1 font-weight-medium">Otvoreni Bugovi</span>
            <v-icon color="error" size="32">mdi-alert-circle</v-icon>
          </div>
          <div class="text-h3 font-weight-bold text-error">
            {{ statistika.otvoreni_bugovi }}
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-4" v-if="grafPodaci">
      <v-col cols="12" md="6">
        <v-card class="elevation-2 rounded-lg pa-6 bg-white" height="100%">
          <v-card-title class="text-h6 font-weight-bold px-0 mb-4 text-blue-grey-darken-3">
            Udio bugova po statusu
          </v-card-title>
          
          <div v-for="item in grafPodaci.podaci" :key="item.status" class="mb-5">
            <div class="d-flex justify-space-between align-center mb-2">
              <span class="font-weight-medium text-blue-grey-darken-2">{{ item.status }} ({{ item.broj }})</span>
              <span class="text-caption font-weight-bold text-grey-darken-1">{{ item.postotak }}%</span>
            </div>
            <v-progress-linear
              :model-value="item.postotak"
              :color="item.boja"
              height="10"
              rounded
              bg-color="grey-lighten-3"
            ></v-progress-linear>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card class="elevation-2 rounded-lg pa-6 bg-white d-flex flex-column" height="100%">
          <v-card-title class="text-h6 font-weight-bold px-0 mb-4 text-blue-grey-darken-3">
            Ukupna razrješenost
          </v-card-title>
          
          <div class="flex-grow-1 d-flex justify-center align-center py-4">
            <v-progress-circular
              :model-value="dohvatiPostotakRijesenih()"
              :size="180"
              :width="18"
              color="success"
              bg-color="grey-lighten-3"
            >
              <div class="text-center">
                <div class="text-h4 font-weight-bold text-blue-grey-darken-4">
                  {{ dohvatiPostotakRijesenih() }}%
                </div>
                <div class="text-subtitle-2 text-grey-darken-1 mt-1 uppercase">Riješeno</div>
              </div>
            </v-progress-circular>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const API_STATISTIKA = 'http://127.0.0.1:5000/statistika'
const API_GRAF = 'http://127.0.0.1:5000/statistika-graf'

const statistika = ref<any>(null)
const grafPodaci = ref<any>(null)

onMounted(async () => {
  try {
    const [resStat, resGraf] = await Promise.all([
      fetch(API_STATISTIKA),
      fetch(API_GRAF)
    ])
    statistika.value = await resStat.json()
    grafPodaci.value = await resGraf.json()
  } catch (error) {
    console.error('Greška pri dohvaćanju podataka za dashboard:', error)
  }
})

const dohvatiPostotakRijesenih = () => {
  if (!grafPodaci.value) return 0
  const rijeseni = grafPodaci.value.podaci.find((i: any) => i.status === 'Riješen')
  return rijeseni ? rijeseni.postotak : 0
}
</script>