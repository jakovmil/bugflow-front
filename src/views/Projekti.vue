<template>
  <v-container>
    <v-row class="mb-2 d-flex align-center">
      <v-col cols="12" md="4">
        <h2 class="text-h4 font-weight-bold text-blue-grey-darken-3">Projekti</h2>
      </v-col>
      <v-col cols="12" md="8" class="text-right">
        <v-btn color="primary" prepend-icon="mdi-plus" elevation="2" @click="otvoriFormu()">
          Dodaj projekt
        </v-btn>
      </v-col>
    </v-row>

    <v-card class="mb-6 elevation-2 rounded-lg pa-4 bg-white">
      <v-text-field
        v-model="search"
        label="Pretraži projekte..."
        prepend-inner-icon="mdi-magnify"
        hide-details
        density="comfortable"
        variant="outlined"
        @input="onSearchInput"
      ></v-text-field>
    </v-card>

    <v-card class="elevation-2 rounded-lg">
      <v-data-table-server
        v-model:items-per-page="itemsPerPage"
        :headers="headers"
        :items="projekti"
        :items-length="totalItems"
        hover
        @update:options="dohvatiProjekte"
      >
        <template v-slot:item.akcije="{ item }">
          <v-btn icon variant="text" color="blue-grey-darken-1" size="small" class="mr-1" @click="otvoriFormu(item)">
            <v-icon>mdi-pencil</v-icon>
          </v-btn>
          <v-btn icon variant="text" color="error" size="small" @click="obrisiProjekt(item.id)">
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </template>
      </v-data-table-server>
    </v-card>

    <v-dialog v-model="dialog" max-width="500px" transition="dialog-bottom-transition">
      <v-card class="rounded-lg">
        <v-card-title class="bg-primary text-white pa-4 d-flex align-center">
          <v-icon class="mr-2">mdi-briefcase</v-icon>
          <span class="text-h6">{{ formTitle }}</span>
        </v-card-title>
        <v-card-text class="pt-6">
          <v-container>
            <v-row>
              <v-col cols="12">
                <v-text-field v-model="editedItem.naziv" label="Naziv projekta" variant="outlined" density="comfortable" prepend-inner-icon="mdi-format-title"></v-text-field>
              </v-col>
              <v-col cols="12">
                <v-text-field v-model="editedItem.klijent" label="Klijent" variant="outlined" density="comfortable" prepend-inner-icon="mdi-domain"></v-text-field>
              </v-col>
            </v-row>
          </v-container>
        </v-card-text>
        <v-card-actions class="pa-4 bg-grey-lighten-4">
          <v-spacer></v-spacer>
          <v-btn color="grey-darken-1" variant="text" prepend-icon="mdi-close" @click="zatvoriDialog">Odustani</v-btn>
          <v-btn color="primary" variant="flat" prepend-icon="mdi-content-save" @click="spremiProjekt">Spremi</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" :timeout="3000" location="bottom right">
      <div class="d-flex align-center font-weight-medium">
        <v-icon class="mr-2">{{ snackbar.icon }}</v-icon>
        {{ snackbar.text }}
      </div>
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

const API_URL = 'http://127.0.0.1:5000/projekti'

const projekti = ref<any[]>([])
const search = ref('')
const dialog = ref(false)
const editedIndex = ref(-1)

// Nove varijable za paginaciju
const totalItems = ref(0)
const itemsPerPage = ref(5)
const page = ref(1)

const headers = [
  { title: 'ID', key: 'id', sortable: false },
  { title: 'Naziv', key: 'naziv', sortable: false },
  { title: 'Klijent', key: 'klijent', sortable: false },
  { title: 'Akcije', key: 'akcije', sortable: false, align: 'end' as const },
]

const defaultItem = { id: null, naziv: '', klijent: '' }
const editedItem = reactive({ ...defaultItem })

const formTitle = computed(() => editedIndex.value === -1 ? 'Novi projekt' : 'Uredi projekt')

// Glavna funkcija za dohvat prilagođena backend paginaciji
const dohvatiProjekte = async (options?: { page?: number, itemsPerPage?: number }) => {
  if (options?.page) page.value = options.page
  if (options?.itemsPerPage) itemsPerPage.value = options.itemsPerPage

  const params = new URLSearchParams({
    page: page.value.toString(),
    per_page: itemsPerPage.value.toString(),
    q: search.value
  })

  try {
    const response = await fetch(`${API_URL}?${params.toString()}`)
    const data = await response.json()
    projekti.value = data.items
    totalItems.value = data.total
  } catch (error) {
    console.error('Greška pri dohvaćanju:', error)
  }
}

// Debounce pretraga (čeka 500ms nakon tipkanja prije slanja upita)
let debounceTimeout: ReturnType<typeof setTimeout> | null = null
const onSearchInput = () => {
  if (debounceTimeout) clearTimeout(debounceTimeout)
  debounceTimeout = setTimeout(() => {
    page.value = 1
    dohvatiProjekte()
  }, 500)
}

// SPOJENA FUNKCIJA: Ako primi 'item', otvara za uređivanje. Ako ne, otvara za dodavanje.
const otvoriFormu = (item: any = null) => {
  if (item && item.id) {
    editedIndex.value = item.id
    Object.assign(editedItem, item)
  } else {
    editedIndex.value = -1
    Object.assign(editedItem, defaultItem)
  }
  dialog.value = true
}

const zatvoriDialog = () => { dialog.value = false; Object.assign(editedItem, defaultItem); editedIndex.value = -1 }

const snackbar = reactive({ show: false, text: '', color: 'success', icon: 'mdi-check-circle' })
const prikaziPoruku = (tekst: string, tip: 'success' | 'error' | 'info' = 'success') => {
  snackbar.text = tekst; snackbar.color = tip; snackbar.icon = tip === 'success' ? 'mdi-check-circle' : (tip === 'error' ? 'mdi-alert-circle' : 'mdi-information'); snackbar.show = true
}

const spremiProjekt = async () => {
  try {
    const metoda = editedIndex.value === -1 ? 'POST' : 'PUT'
    const url = editedIndex.value === -1 ? API_URL : `${API_URL}/${editedItem.id}`
    await fetch(url, { method: metoda, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editedItem) })
    zatvoriDialog()
    await dohvatiProjekte()
    prikaziPoruku('Projekt je uspješno spremljen!')
  } catch (error) { prikaziPoruku('Došlo je do greške pri spremanju.', 'error') }
}

const obrisiProjekt = async (id: number) => {
  if (confirm('Jeste li sigurni da želite obrisati ovaj projekt?')) {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      await dohvatiProjekte()
      prikaziPoruku('Projekt je uspješno obrisan!', 'info')
    } catch (error) { prikaziPoruku('Došlo je do greške pri brisanju.', 'error') }
  }
}
</script>