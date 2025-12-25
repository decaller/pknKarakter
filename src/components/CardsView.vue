<script setup>
import { useBakatData } from '../composables/useBakatData';

const props = defineProps({
  items: Array
});

const emit = defineEmits(['select']);

const { getLineageColor, getCardStyles, getPolarity } = useBakatData();
</script>

<template>
  <div class="view-section">
      <div v-if="items.length === 0" class="text-center py-10 opacity-50">
          <i class="fa-regular fa-folder-open text-4xl mb-2"></i>
          <p>Data tidak ditemukan.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <div 
            v-for="item in items" 
            :key="item.groupId + '-' + item.pillar?.no"
            class="card bg-base-100 shadow-sm hover:shadow-lg transition-all border border-base-200 cursor-pointer hover-scale"
            :class="getCardStyles(getLineageColor(item)).border"
            @click="emit('select', item)"
          >
              <div class="card-body p-4">
                  <h3 class="font-bold text-lg">{{ item.name }}</h3>
                  <p v-if="item.data.arab" class="font-arab text-xl text-right" :class="getCardStyles(getLineageColor(item)).text">
                      {{ item.data.arab }}
                  </p>
                  <p class="text-sm opacity-70 line-clamp-2 mt-1">{{ item.data.definisi || '-' }}</p>
                  
                  <div class="mt-3 flex flex-wrap gap-1">
                       <span class="badge badge-xs font-bold uppercase tracking-wider" :class="getCardStyles(getLineageColor(item)).badge">
                           {{ getCardStyles(getLineageColor(item)).name }}
                       </span>
                       <span v-if="getPolarity(item)" class="badge badge-xs font-bold uppercase tracking-wider ml-1"
                             :class="getPolarity(item) === 'Introvert' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-cyan-100 text-cyan-700 border-cyan-200'">
                           {{ getPolarity(item) }}
                       </span>
                  </div>
              </div>
          </div>
      </div>
  </div>
</template>
