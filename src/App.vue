<script setup>
import { ref, computed, onMounted } from 'vue';
import NavBar from './components/NavBar.vue';
import MapView from './components/MapView.vue';
import CardsView from './components/CardsView.vue';
import TableView from './components/TableView.vue';
import DetailModal from './components/DetailModal.vue';
import { useBakatData } from './composables/useBakatData';

const { loading, fetchData, allItems, rawData } = useBakatData();

const activeTab = ref('map');
const selectedItem = ref(null);
const isModalOpen = ref(false);

const searchQuery = ref('');
const activeCategory = ref('all');

const categories = computed(() => {
    if (!rawData.value) return ['all'];
    return [ 'all', ...Object.keys(rawData.value).sort((a,b) => parseInt(a) - parseInt(b)) ];
});

const getCategoryLabel = (cat) => {
    if (cat === 'all') return 'Semua';
    if (cat === '40') return '40 Pilar';
    if (cat === '2') return 'Int/Ext';
    return `Kelompok ${cat}`;
};

// Global Filtering
const filteredItems = computed(() => {
    return allItems.value.filter(item => {
        const q = searchQuery.value.toLowerCase();
        const matchesSearch = item.name.toLowerCase().includes(q) || (item.data.definisi || '').toLowerCase().includes(q);
        const matchesCategory = activeCategory.value === 'all' || item.groupId === activeCategory.value;
        return matchesSearch && matchesCategory;
    });
});

const handleSelect = (item) => {
    selectedItem.value = item;
    isModalOpen.value = true;
};

const handleModalClose = () => {
    isModalOpen.value = false;
    // Don't nullify selectedItem immediately to allow animations if any, or keep it for history
    // But for now, safe to keep or nullify.
};

// Initial Data Load
onMounted(() => {
    fetchData();
});
</script>

<template>
  <div class="bg-base-200 min-h-screen flex flex-col font-sans text-base-content transition-colors duration-300">
     <NavBar v-model:active-tab="activeTab" />

     <main class="container mx-auto p-4 md:p-6 flex-grow">
          <!-- Header -->
          <div class="text-center py-6 bg-base-100 rounded-box shadow-sm mb-6">
              <h1 class="text-3xl font-bold mb-2">Ensiklopedia Karakter</h1>
              <p class="opacity-70 text-sm max-w-xl mx-auto">
                  Peta interaktif struktur kepribadian manusia berdasarkan jalur Karsa, Cipta, dan Rasa.
              </p>
          </div>

          <!-- Loading -->
          <div v-if="loading" class="flex flex-col items-center gap-4 mb-4">
               <span class="loading loading-spinner loading-lg text-primary"></span>
               <span class="text-sm opacity-60">Mengambil data...</span>
          </div>

          <!-- Content -->
          <div v-else class="w-full fade-in">
                <!-- Global Search -->
                <div class="form-control w-full max-w-lg mx-auto mb-6">
                    <input
                        type="text"
                        placeholder="Cari sifat, definisi, atau kata kunci..."
                        class="input input-bordered w-full shadow-sm"
                        v-model="searchQuery"
                    />
                </div>

                <!-- Category Filter -->
                <div class="flex flex-wrap gap-2 justify-center mb-6">
                    <button 
                        v-for="cat in categories" 
                        :key="cat"
                        class="btn btn-sm"
                        :class="activeCategory === cat ? 'btn-primary' : 'btn-outline'"
                        @click="activeCategory = cat"
                    >
                        {{ getCategoryLabel(cat) }}
                    </button>
                </div>
                
                <!-- View: Map -->
                <div v-show="activeTab === 'map'">
                    <div class="card bg-base-100 shadow-xl border border-base-200 mb-8">
                          <div class="bg-base-200 px-4 py-2 border-b border-base-300 flex justify-between items-center rounded-t-xl">
                              <span class="font-bold text-sm opacity-70"><i class="fa-solid fa-map"></i> Peta Visual</span>
                              <span class="text-xs opacity-50">Klik area berwarna untuk detail</span>
                          </div>
                          <div class="card-body p-4">
                               <MapView :filtered-items="filteredItems" @select="handleSelect" />
                          </div>
                    </div>
                </div>

                <!-- View: Cards -->
                <div v-show="activeTab === 'cards'">
                    <CardsView 
                        :items="filteredItems" 
                        @select="handleSelect" 
                    />
                </div>

                <!-- View: Table -->
                <div v-show="activeTab === 'table'">
                    <TableView 
                        :items="filteredItems"
                        @select="handleSelect" 
                    />
                </div>
          </div>
     </main>

     <DetailModal :item="selectedItem" :is-open="isModalOpen" @close="handleModalClose" @open-item="handleSelect" />
  </div>
</template>
