<template>
  <v-container>
    <v-row class="mb-2 d-flex align-center">
      <v-col cols="12" md="4">
        <h2 class="text-h4 font-weight-bold text-blue-grey-darken-3">Testeri</h2>
      </v-col>
      <v-col cols="12" md="8" class="text-right">
        <v-btn color="primary" prepend-icon="mdi-plus" elevation="2" @click="otvoriFormu()">Dodaj testera</v-btn>
      </v-col>
    </v-row>

    <v-card class="mb-6 elevation-2 rounded-lg pa-4 bg-white">
      <v-text-field v-model="search" label="Pretraži testere..." prepend-inner-icon="mdi-magnify" hide-details density="comfortable" variant="outlined" @input="onSearchInput"></v-text-field>
    </v-card>

    <v-card class="elevation-2 rounded-lg">
      <v-data-table-server
        v-model:items-per-page="itemsPerPage"
        :headers="headers"
        :items="testeri"
        :items-length="totalItems"
        hover
        @update:options="dohvati"
      >
        <template v-slot:item.razina="{ item }">
          <v-chip :color="item.razina === 'Senior' ? 'purple' : (item.razina === 'Medior' ? 'info' : 'success')" size="small" variant="flat">{{ item.razina }}</v-chip>
        </template>
        <template v-slot:item.akcije="{ item }">
          <v-btn icon variant="text" color="blue-grey-darken-1" size="small" class="mr-1" @click="otvoriFormu(item)"><v-icon>mdi-pencil</v-icon></v-btn>
          <v-btn icon variant="text" color="error" size="small" @click="obrisi(item.id)"><v-icon>mdi-delete</v-icon></v-btn>
        </template>
      </v-data-table-server>
    </v-card>

    <v-dialog v-model="dialog" max-width="500px" transition="dialog-bottom-transition">
      <v-card class="rounded-lg">
        <v-card-title class="bg-primary text-white pa-4 d-flex align-center"><v-icon class="mr-2">mdi-account-group</v-icon><span class="text-h6">{{ formTitle }}</span></v-card-title>
        <v-card-text class="pt-6">
          <v-container>
            <v-row>
              <v-col cols="12"><v-text-field v-model="editedItem.ime" label="Ime" variant="outlined" density="comfortable" prepend-inner-icon="mdi-account"></v-text-field></v-col>
              <v-col cols="12"><v-text-field v-model="editedItem.prezime" label="Prezime" variant="outlined" density="comfortable" prepend-inner-icon="mdi-account"></v-text-field></v-col>
              <v-col cols="12"><v-select v-model="editedItem.razina" :items="['Junior', 'Medior', 'Senior']" label="Razina" variant="outlined" density="comfortable" prepend-inner-icon="mdi-star"></v-select></v-col>
            </v-row>
          </v-container>
        </v-card-text>
        <v-card-actions class="pa-4 bg-grey-lighten-4">
          <v-spacer></v-spacer>
          <v-btn color="grey-darken-1" variant="text" prepend-icon="mdi-close" @click="zatvori">Odustani</v-btn>
          <v-btn color="primary" variant="flat" prepend-icon="mdi-content-save" @click="spremi">Spremi</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" :timeout="3000" location="bottom right">
      <div class="d-flex align-center font-weight-medium"><v-icon class="mr-2">{{ snackbar.icon }}</v-icon>{{ snackbar.text }}</div>
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

const API_URL = 'http://127.0.0.1:5000/testeri'
const testeri = ref<any[]>([])
const search = ref('')
const dialog = ref(false)
const editedIndex = ref(-1)

// Varijable za paginaciju
const totalItems = ref(0)
const itemsPerPage = ref(5)
const page = ref(1)

const headers = [
  { title: 'ID', key: 'id', sortable: false },
  { title: 'Ime', key: 'ime', sortable: false },
  { title: 'Prezime', key: 'prezime', sortable: false },
  { title: 'Razina', key: 'razina', sortable: false },
  { title: 'Akcije', key: 'akcije', sortable: false, align: 'end' as const },
]

const defaultItem = { id: null, ime: '', prezime: '', razina: 'Junior' }
const editedItem = reactive({ ...defaultItem })
const formTitle = computed(() => editedIndex.value === -1 ? 'Novi tester' : 'Uredi testera')

const snackbar = reactive({ show: false, text: '', color: 'success', icon: 'mdi-check-circle' })
const prikaziPoruku = (tekst: string, tip: 'success' | 'error' | 'info' = 'success') => { snackbar.text = tekst; snackbar.color = tip; snackbar.icon = tip === 'success' ? 'mdi-check-circle' : (tip === 'error' ? 'mdi-alert-circle' : 'mdi-information'); snackbar.show = true }

// Prilagođen dohvat za paginaciju
const dohvati = async (options?: { page?: number, itemsPerPage?: number }) => {
  if (options?.page) page.value = options.page
  if (options?.itemsPerPage) itemsPerPage.value = options.itemsPerPage

  const params = new URLSearchParams({
    page: page.value.toString(),
    per_page: itemsPerPage.value.toString(),
    q: search.value
  })

  const res = await fetch(`${API_URL}?${params.toString()}`)
  const data = await res.json()
  testeri.value = data.items
  totalItems.value = data.total
}

// Debounce funkcionalnost
let debounceTimeout: ReturnType<typeof setTimeout> | null = null
const onSearchInput = () => {
  if (debounceTimeout) clearTimeout(debounceTimeout)
  debounceTimeout = setTimeout(() => { page.value = 1; dohvati() }, 500)
}

// Spojena funkcija za otvaranje forme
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

const zatvori = () => { dialog.value = false; Object.assign(editedItem, defaultItem); editedIndex.value = -1 }

const spremi = async () => {
  const metoda = editedIndex.value === -1 ? 'POST' : 'PUT'
  const url = editedIndex.value === -1 ? API_URL : `${API_URL}/${editedItem.id}`
  await fetch(url, { method: metoda, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editedItem) })
  zatvori(); await dohvati(); prikaziPoruku('Uspješno spremljeno!')
}

const obrisi = async (id: number) => {
  if (confirm('Obrisati testera?')) { await fetch(`${API_URL}/${id}`, { method: 'DELETE' }); await dohvati(); prikaziPoruku('Uspješno obrisano!', 'info') }
}
</script>