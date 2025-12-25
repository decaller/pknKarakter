<script setup>
import { computed, watch, nextTick, ref } from 'vue';
import { useBakatData } from '../composables/useBakatData';
import MapView from './MapView.vue'; // We re-use MapView for the highlight map

const props = defineProps({
  item: Object,
  isOpen: Boolean
});

const emit = defineEmits(['close', 'open-item']);

const { getLineageColor, getCardStyles, getPolarity, findItem } = useBakatData();

const style = computed(() => props.item ? getCardStyles(getLineageColor(props.item)) : {});
const polarity = computed(() => props.item ? getPolarity(props.item) : null);

const modalDialog = ref(null);

watch(() => props.isOpen, (newVal) => {
    if (newVal && modalDialog.value) {
        modalDialog.value.showModal();
    } else if (modalDialog.value) {
        modalDialog.value.close();
    }
});

const handleClose = () => {
    emit('close');
};

const openLinkedItem = (p) => {
    const t = findItem(p.group, p.no);
    if (t) emit('open-item', t);
};

const childLinks = computed(() => {
    if(!props.item) return [];
    // We would need the full list to find children, but DetailModal receives only one item.
    // Ideally the parent should pass children or we access the global store.
    // For now, we will assume the structure is self-contained or we fetch from composable if needed.
    // But wait, useBakatData provides `allItems`. We can use it.
    return []; // Placeholder, see logic below
});

// Accessing allItems for child relations
const { allItems } = useBakatData();
const relatedChildren = computed(() => {
    if (!props.item || !allItems.value.length) return [];
    return allItems.value.filter(
        (c) => c.parents && c.parents.some((p) => p.group === props.item.groupId && p.no === props.item.pillar.no)
    );
});

const openChild = (c) => {
    emit('open-item', c);
}

</script>

<template>
  <dialog ref="modalDialog" class="modal modal-bottom sm:modal-middle backdrop-blur-sm" @close="handleClose">
      <div v-if="item" class="modal-box w-11/12 max-w-6xl p-0 bg-base-100 flex flex-col max-h-[90vh] shadow-2xl overflow-hidden">
          <!-- Header -->
          <div class="bg-base-200 border-b border-base-300 p-4 sticky top-0 z-20 flex justify-between items-center">
              <div class="flex items-center gap-3 overflow-hidden">
                  <h3 class="font-bold text-xl line-clamp-1">{{ item.name }}</h3>
                  <span class="badge font-bold hidden sm:inline-flex" :class="style.badge">{{ style.name }}</span>
                  <span v-if="polarity" class="badge badge-neutral badge-outline font-bold hidden sm:inline-flex">{{ polarity }}</span>
              </div>
              <form method="dialog">
                  <button class="btn btn-sm btn-circle btn-ghost" @click="handleClose">✕</button>
              </form>
          </div>

          <!-- Content -->
          <div class="p-6 pt-0 overflow-y-auto custom-scroll">
              <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                  <div class="lg:col-span-2">
                       <h3 v-if="item.groupId === '40'" class="text-lg font-bold opacity-70 mb-2">{{ item.data.nama_lengkap }}</h3>
                       <p class="font-arab text-4xl mb-4 leading-relaxed" :class="style.text">{{ item.data.arab }}</p>
                       <p class="text-xl font-medium opacity-80 italic mb-6">"{{ item.data.definisi }}"</p>
                       <p v-if="item.data.uraian" class="mb-4 bg-base-200 p-3 rounded text-sm">{{ item.data.uraian }}</p>

                       <!-- Group 3 Extras -->
                       <div v-if="item.groupId === '3'" class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                            <div class="bg-blue-50 text-blue-900 p-4 rounded-lg border border-blue-100">
                                <h4 class="font-bold text-sm uppercase mb-2 flex items-center gap-2"><i class="fa-solid fa-book-open"></i> Gaya Belajar</h4>
                                <p class="font-arab text-xl mb-1">{{ item.data.gaya_belajar_arab }}</p>
                                <p class="font-bold text-lg">{{ item.data.gaya_belajar }}</p>
                                <p class="text-sm mt-2 opacity-80 leading-relaxed">{{ item.data.gaya_belajar_definisi }}</p>
                            </div>
                            <div class="bg-pink-50 text-pink-900 p-4 rounded-lg border border-pink-100">
                                <h4 class="font-bold text-sm uppercase mb-2 flex items-center gap-2"><i class="fa-solid fa-heart"></i> Bahasa Hati</h4>
                                <p class="font-bold text-lg">{{ item.data.bahasa_hati }}</p>
                                <p class="text-sm mt-2 opacity-80 leading-relaxed">{{ item.data.bahasa_hati_definisi }}</p>
                            </div>
                       </div>

                       <!-- Group 40 Extras -->
                        <div v-if="item.groupId === '40'">
                             <div class="divider text-xs font-bold uppercase tracking-widest opacity-50 my-6">Diagnosa Ekstrem</div>
                             <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div class="bg-error/10 border border-error/20 p-4 rounded-lg">
                                    <div class="flex items-center gap-2 mb-2"><span class="badge badge-error badge-sm text-white">Lalai/Meremehkan</span></div>
                                    <div class="font-arab text-2xl mb-1">{{ item.data.lalai_arab }}</div>
                                    <div class="font-bold text-lg">{{ item.data.lalai_nama_lengkap }}</div>
                                    <p class="text-sm mt-1 italic opacity-80">"{{ item.data.lalai_definisi }}"</p>
                                </div>
                                <div class="bg-warning/10 border border-warning/20 p-4 rounded-lg">
                                    <div class="flex items-center gap-2 mb-2"><span class="badge badge-warning badge-sm">Berlebihan</span></div>
                                    <div class="font-arab text-2xl mb-1">{{ item.data.lebih_arab }}</div>
                                    <div class="font-bold text-lg">{{ item.data.lebih_nama_lengkap }}</div>
                                    <p class="text-sm mt-1 italic opacity-80">"{{ item.data.lebih_definisi }}"</p>
                                </div>
                             </div>
                             <div class="bg-success/10 border border-success/20 p-4 rounded-lg">
                                <h4 class="font-bold text-success text-sm mb-2 uppercase"><i class="fa-solid fa-briefcase"></i> Potensi Karir</h4>
                                <p class="text-sm mb-2"><strong>Profesi:</strong> {{ item.data.profesi }}</p>
                                <p class="text-sm"><strong>Jurusan:</strong> {{ item.data.jurusan }}</p>
                            </div>
                        </div>

                        <!-- Relations -->
                        <div class="bg-base-200 p-4 rounded-lg mt-4 text-sm">
                            <h4 class="font-bold opacity-50 mb-2 uppercase">Hubungan Keluarga Bakat</h4>
                            <div class="mb-2 flex flex-wrap gap-2 items-center">
                                <span class="font-bold w-24">Orang Tua:</span>
                                <span v-if="!item.parents || !item.parents.length" class="opacity-50">-</span>
                                <button v-else v-for="p in item.parents" :key="p.group + p.no" class="btn btn-xs btn-outline" @click="openLinkedItem(p)">
                                    <i class="fa-solid fa-arrow-up"></i> {{ findItem(p.group, p.no)?.name || '?' }}
                                </button>
                            </div>
                            <div class="flex flex-wrap gap-2 items-center">
                                <span class="font-bold w-24">Turunan:</span>
                                <span v-if="!relatedChildren.length" class="opacity-50">-</span>
                                <button v-else v-for="c in relatedChildren" :key="c.name" class="btn btn-xs btn-outline btn-accent" @click="openChild(c)">
                                    <i class="fa-solid fa-arrow-down"></i> {{ c.name }}
                                </button>
                            </div>
                        </div>
                  </div>
                  <div class="lg:col-span-1">
                      <!-- Map Preview -->
                       <div class="mb-6 w-full overflow-hidden bg-white rounded-lg p-2 flex justify-center border border-base-200 shadow-inner">
                       <div class="mb-6 w-full overflow-hidden bg-white rounded-lg p-2 flex justify-center border border-base-200 shadow-inner">
                            <MapView :is-mini="true" :highlight-item="item" @select="openChild" />
                       </div>
                       </div>
                       <div class="text-center text-xs opacity-50 mt-2">Lokasi pada Peta</div>
                  </div>
              </div>
          </div>
      </div>
      <form method="dialog" class="modal-backdrop">
          <button @click="handleClose">close</button>
      </form>
  </dialog>
</template>
