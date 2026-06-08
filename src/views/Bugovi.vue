<template>
  <v-container>
    <v-row class="mb-2 d-flex align-center">
      <v-col cols="12" md="4">
        <h2 class="text-h4 font-weight-bold text-blue-grey-darken-3">Bugovi</h2>
      </v-col>
      <v-col cols="12" md="8" class="text-right">
        <v-btn color="primary" prepend-icon="mdi-plus" elevation="2" @click="otvoriFormu">
          Prijavi bug
        </v-btn>
      </v-col>
    </v-row>

    <v-card class="mb-6 elevation-2 rounded-lg pa-4 bg-white">
      <v-row>
        <v-col cols="12" md="4">
          <v-text-field
            v-model="search"
            label="Pretraži (naslov, opis...)"
            prepend-inner-icon="mdi-magnify"
            hide-details
            density="comfortable"
            variant="outlined"
            @input="onSearchInput"
          ></v-text-field>
        </v-col>
        <v-col cols="12" md="4">
          <v-select
            v-model="filterStatus"
            :items="['Otvoren', 'U izradi', 'Riješen']"
            label="Status"
            prepend-inner-icon="mdi-filter"
            hide-details
            density="comfortable"
            variant="outlined"
            clearable
            @update:model-value="resetirajIPonovnoDohvati"
          ></v-select>
        </v-col>
        <v-col cols="12" md="4">
          <v-select
            v-model="filterProjekt"
            :items="projektiDropdown"
            label="Projekt"
            prepend-inner-icon="mdi-briefcase"
            hide-details
            density="comfortable"
            variant="outlined"
            clearable
            @update:model-value="resetirajIPonovnoDohvati"
          ></v-select>
        </v-col>
      </v-row>
    </v-card>

    <v-card class="elevation-2 rounded-lg">
      <v-data-table-server
        v-model:items-per-page="itemsPerPage"
        :headers="headers"
        :items="bugovi"
        :items-length="totalItems"
        hover
        @update:options="dohvati"
      >
        <template v-slot:item.status="{ item }">
          <v-chip
            :color="dohvatiBojuStatusa(item.status)"
            size="small"
            class="text-uppercase font-weight-bold"
            variant="flat"
          >
            {{ item.status }}
          </v-chip>
        </template>

        <template v-slot:item.akcije="{ item }">
          <v-tooltip text="Uredi" location="top">
            <template v-slot:activator="{ props }">
              <v-btn v-bind="props" icon variant="text" color="blue-grey-darken-1" size="small" class="mr-1" @click="uredi(item)">
                <v-icon>mdi-pencil</v-icon>
              </v-btn>
            </template>
          </v-tooltip>
          
          <v-tooltip text="Obriši" location="top">
            <template v-slot:activator="{ props }">
              <v-btn v-bind="props" icon variant="text" color="error" size="small" @click="obrisi(item.id)">
                <v-icon>mdi-delete</v-icon>
              </v-btn>
            </template>
          </v-tooltip>
        </template>
      </v-data-table-server>
    </v-card>

    <v-dialog v-model="dialog" max-width="600px" transition="dialog-bottom-transition">
      <v-card class="rounded-lg">
        <v-card-title class="bg-primary text-white pa-4 d-flex align-center">
          <v-icon class="mr-2">mdi-bug</v-icon>
          <span class="text-h6">{{ formTitle }}</span>
        </v-card-title>
        
        <v-card-text class="pt-6">
          <v-container>
            <v-row>
              <v-col cols="12">
                <v-text-field v-model="editedItem.naslov" label="Naslov buga" variant="outlined" density="comfortable" prepend-inner-icon="mdi-format-title"></v-text-field>
              </v-col>
              <v-col cols="12">
                <v-textarea v-model="editedItem.opis" label="Opis" rows="3" variant="outlined" density="comfortable" prepend-inner-icon="mdi-text"></v-textarea>
              </v-col>
              <v-col cols="12" md="4">
                <v-select v-model="editedItem.status" :items="['Otvoren', 'U izradi', 'Riješen']" label="Status" variant="outlined" density="comfortable"></v-select>
              </v-col>
              <v-col cols="12" md="4">
                <v-select v-model="editedItem.projekt_id" :items="projektiDropdown" label="Projekt" variant="outlined" density="comfortable"></v-select>
              </v-col>
              <v-col cols="12" md="4">
                <v-select v-model="editedItem.tester_id" :items="testeriDropdown" label="Tester (opcionalno)" clearable variant="outlined" density="comfortable"></v-select>
              </v-col>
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
      <div class="d-flex align-center font-weight-medium">
        <v-icon class="mr-2">{{ snackbar.icon }}</v-icon>
        {{ snackbar.text }}
      </div>
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'

const API_URL = 'http://127.0.0.1:5000/bugovi'
const API_PROJEKTI = 'http://127.0.0.1:5000/projekti-dropdown'
const API_TESTERI = 'http://127.0.0.1:5000/testeri-dropdown'

const bugovi = ref<any[]>([])
const projektiDropdown = ref<any[]>([])
const testeriDropdown = ref<any[]>([])

const totalItems = ref(0)
const itemsPerPage = ref(5)
const page = ref(1)
const search = ref('')

const filterStatus = ref<string | null>(null)
const filterProjekt = ref<number | null>(null)

const dialog = ref(false)
const editedIndex = ref(-1)

//Snackbar
const snackbar = reactive({
  show: false,
  text: '',
  color: 'success',
  icon: 'mdi-check-circle'
})

const prikaziPoruku = (tekst: string, tip: 'success' | 'error' | 'info' = 'success') => {
  snackbar.text = tekst
  snackbar.color = tip
  snackbar.icon = tip === 'success' ? 'mdi-check-circle' : (tip === 'error' ? 'mdi-alert-circle' : 'mdi-information')
  snackbar.show = true
}

const headers = [
  { title: 'ID', key: 'id', sortable: false },
  { title: 'Naslov', key: 'naslov', sortable: false },
  { title: 'Status', key: 'status', sortable: false },
  { title: 'Projekt', key: 'projekt_naziv', sortable: false },
  { title: 'Tester', key: 'tester_ime_prezime', sortable: false },
  { title: 'Akcije', key: 'akcije', sortable: false, align: 'end' as const },
]

const defaultItem = { id: null, naslov: '', opis: '', status: 'Otvoren', projekt_id: null, tester_id: null }
const editedItem = reactive({ ...defaultItem })

const formTitle = computed(() => editedIndex.value === -1 ? 'Novi Bug' : 'Uredi Bug')

onMounted(async () => {
  await dohvatiDropdowns()
})

const dohvatiBojuStatusa = (status: string) => {
  if (status === 'Otvoren') return 'error'
  if (status === 'U izradi') return 'warning'
  if (status === 'Riješen') return 'success'
  return 'grey'
}

const dohvatiDropdowns = async () => {
  const [projRes, testRes] = await Promise.all([fetch(API_PROJEKTI), fetch(API_TESTERI)])
  projektiDropdown.value = await projRes.json()
  testeriDropdown.value = await testRes.json()
}

const dohvati = async (options?: { page?: number, itemsPerPage?: number }) => {
  if (options?.page) page.value = options.page
  if (options?.itemsPerPage) itemsPerPage.value = options.itemsPerPage

  const params = new URLSearchParams({
    page: page.value.toString(),
    per_page: itemsPerPage.value.toString(),
    q: search.value,
    status: filterStatus.value || '',
    projekt_id: filterProjekt.value ? filterProjekt.value.toString() : ''
  })

  const response = await fetch(`${API_URL}?${params.toString()}`)
  const data = await response.json()
  bugovi.value = data.items
  totalItems.value = data.total
}

const resetirajIPonovnoDohvati = () => { page.value = 1; dohvati() }

let debounceTimeout: ReturnType<typeof setTimeout> | null = null
const onSearchInput = () => {
  if (debounceTimeout) clearTimeout(debounceTimeout)
  debounceTimeout = setTimeout(() => resetirajIPonovnoDohvati(), 500)
}

const otvoriFormu = () => { editedIndex.value = -1; Object.assign(editedItem, defaultItem); dialog.value = true }
const uredi = (item: any) => { editedIndex.value = item.id; Object.assign(editedItem, item); dialog.value = true }
const zatvori = () => { dialog.value = false; Object.assign(editedItem, defaultItem); editedIndex.value = -1 }

const spremi = async () => {
  try {
    const metoda = editedIndex.value === -1 ? 'POST' : 'PUT'
    const url = editedIndex.value === -1 ? API_URL : `${API_URL}/${editedItem.id}`
    await fetch(url, { method: metoda, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editedItem) })
    zatvori()
    await dohvati()
    prikaziPoruku('Bug je uspješno spremljen.')
  } catch (err) {
    prikaziPoruku('Greška prilikom spremanja.', 'error')
  }
}

const obrisi = async (id: number) => {
  if (confirm('Jeste li sigurni da želite obrisati ovaj bug?')) {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      await dohvati()
      prikaziPoruku('Bug je uspješno obrisan.', 'info')
    } catch (err) {
      prikaziPoruku('Greška prilikom brisanja.', 'error')
    }
  }
}
</script>