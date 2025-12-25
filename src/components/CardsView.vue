<script setup>
import { computed } from 'vue';
import { useBakatData } from '../composables/useBakatData';

const props = defineProps({
  items: Array
});

const emit = defineEmits(['select']);

const { getLineageColor, getCardStyles, getPolarity } = useBakatData();

const groupedItems = computed(() => {
    const groups = {};
    props.items.forEach(item => {
        if (!groups[item.groupId]) groups[item.groupId] = [];
        groups[item.groupId].push(item);
    });
    
    // Sort Helper: Red (Karsa) -> Yellow (Cipta) -> Green (Rasa)
    const colorOrder = { 'red': 0, 'yellow': 1, 'green': 2, 'gray': 3 };
    const sortByLineage = (a, b) => {
        const colorA = getLineageColor(a);
        const colorB = getLineageColor(b);
        return (colorOrder[colorA] ?? 3) - (colorOrder[colorB] ?? 3);
    };

    // Convert to array and sort
    return Object.keys(groups)
        .sort((a, b) => parseInt(a) - parseInt(b))
        .map(key => {
            const groupItems = groups[key];
            const isSplitView = ['6', '18', '40'].includes(key);
            let intro = [], extro = [], others = [];

            if (isSplitView) {
                groupItems.forEach(i => {
                    const p = getPolarity(i);
                    if (p === 'Introvert') intro.push(i);
                    else if (p === 'Extrovert') extro.push(i);
                    else others.push(i);
                });
            } else {
                others = groupItems;
            }

            // Apply Sort
            intro.sort(sortByLineage);
            extro.sort(sortByLineage);
            others.sort(sortByLineage);

            return {
                id: key,
                isSplitView,
                intro,
                extro,
                others, // For non-split groups, or items without polarity in split groups
                items: groupItems // Fallback or raw
            };
        });
});

const getGroupLabel = (id) => {
    switch(id) {
        case '2': return 'Kutub (2 Pilar)';
        case '3': return 'Rumpun Sifat (3 Pilar)';
        case '6': return 'Sifat Dasar (6 Pilar)';
        case '18': return 'Potensi Bakat (18 Pilar)';
        case '40': return 'Tafsir Bakat (40 Pilar)';
        default: return `Kelompok ${id}`;
    }
};
</script>

<template>
  <div class="view-section space-y-12">
      <div v-if="items.length === 0" class="text-center py-10 opacity-50">
          <i class="fa-regular fa-folder-open text-4xl mb-2"></i>
          <p>Data tidak ditemukan.</p>
      </div>

      <div v-for="group in groupedItems" :key="group.id" class="group-section">
          <!-- Group Header -->
          <div class="flex items-center gap-3 mb-6 border-b border-base-300 pb-2">
              <span class="badge badge-lg badge-neutral">{{ group.id }}</span>
              <h2 class="text-xl font-bold">{{ getGroupLabel(group.id) }}</h2>
          </div>

          <!-- Split View for 6, 18, 40 -->
          <div v-if="group.isSplitView" class="grid grid-cols-1 md:grid-cols-2 gap-8">
              <!-- Introvert Column -->
              <div v-if="group.intro.length > 0" class="  ">
                  <h3 class="font-bold text-center mb-4 text-purple-800 uppercase tracking-widest text-sm bg-purple-100 py-1 rounded-full">Introvert</h3>
                  <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div 
                        v-for="item in group.intro" 
                        :key="item.groupId + '-' + item.pillar?.no"
                        class="card bg-base-100 shadow-sm hover:shadow-md transition-all border border-base-200 cursor-pointer hover-scale h-full"
                        :class="getCardStyles(getLineageColor(item)).border"
                        @click="emit('select', item)"
                      >
                          <div class="card-body p-4 relative">
                              <div>
                                <h3 class="font-bold text-base capitalize">{{ item.name }}</h3>
                                <p v-if="item.data.nama" class="text-xs font-semibold opacity-60 uppercase tracking-wide mb-1">{{ item.data.nama }}</p>
                              </div>

                              <p v-if="item.data.arab" class="font-arab text-lg text-right absolute top-4 right-4" :class="getCardStyles(getLineageColor(item)).text">
                                  {{ item.data.arab }}
                              </p>
                              
                              <div class="mt-8 flex flex-wrap gap-1">
                                   <span class="badge badge-xs font-bold uppercase tracking-wider" :class="getCardStyles(getLineageColor(item)).badge">
                                       {{ getCardStyles(getLineageColor(item)).name }}
                                   </span>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>

              <!-- Extrovert Column -->
              <div v-if="group.extro.length > 0" class="   ">
                   <h3 class="font-bold text-center mb-4 text-cyan-800 uppercase tracking-widest text-sm bg-cyan-100 py-1 rounded-full">Extrovert</h3>
                   <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div 
                        v-for="item in group.extro" 
                        :key="item.groupId + '-' + item.pillar?.no"
                        class="card bg-base-100 shadow-sm hover:shadow-md transition-all border border-base-200 cursor-pointer hover-scale h-full"
                        :class="getCardStyles(getLineageColor(item)).border"
                        @click="emit('select', item)"
                      >
                          <div class="card-body p-4 relative">
                              <div>
                                <h3 class="font-bold text-base capitalize">{{ item.name }}</h3>
                                <p v-if="item.data.nama" class="text-xs font-semibold opacity-60 uppercase tracking-wide mb-1">{{ item.data.nama }}</p>
                              </div>

                              <p v-if="item.data.arab" class="font-arab text-lg text-right absolute top-4 right-4" :class="getCardStyles(getLineageColor(item)).text">
                                  {{ item.data.arab }}
                              </p>
                              
                              <div class="mt-8 flex flex-wrap gap-1">
                                   <span class="badge badge-xs font-bold uppercase tracking-wider" :class="getCardStyles(getLineageColor(item)).badge">
                                       {{ getCardStyles(getLineageColor(item)).name }}
                                   </span>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
              
              <!-- Fallback for items in separated group but undefined polarity -->
               <div v-if="group.others.length > 0" class="col-span-full">
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        <div 
                            v-for="item in group.others" 
                            :key="item.groupId + '-' + item.pillar?.no"
                            class="card bg-base-100 shadow-sm hover:shadow-md transition-all border border-base-200 cursor-pointer hover-scale"
                            :class="getCardStyles(getLineageColor(item)).border"
                            @click="emit('select', item)"
                        >
                            <div class="card-body p-4 relative">
                                <div>
                                    <h3 class="font-bold text-lg capitalize">{{ item.name }}</h3>
                                    <p v-if="item.data.nama" class="text-xs font-semibold opacity-60 uppercase tracking-wide mb-1">{{ item.data.nama }}</p>
                                </div>
                                <p v-if="item.data.arab" class="font-arab text-xl text-right absolute top-4 right-4" :class="getCardStyles(getLineageColor(item)).text">
                                    {{ item.data.arab }}
                                </p>
                                <div class="mt-8 flex flex-wrap gap-1">
                                    <span class="badge badge-xs font-bold uppercase tracking-wider" :class="getCardStyles(getLineageColor(item)).badge">
                                        {{ getCardStyles(getLineageColor(item)).name }}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
               </div>
          </div>

          <!-- Default Grid Layout (Groups 2, 3) -->
          <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <div 
                v-for="item in group.others" 
                :key="item.groupId + '-' + item.pillar?.no"
                class="card bg-base-100 shadow-sm hover:shadow-lg transition-all border border-base-200 cursor-pointer hover-scale"
                :class="getCardStyles(getLineageColor(item)).border"
                @click="emit('select', item)"
              >
                  <div class="card-body p-4 relative">
                      <div class="pr-8">
                        <h3 class="font-bold text-lg capitalize">{{ item.name }}</h3>
                        <p v-if="item.data.nama" class="text-xs font-semibold opacity-60 uppercase tracking-wide mb-1">{{ item.data.nama }}</p>
                      </div>
                      <p v-if="item.data.arab" class="font-arab text-xl text-right absolute top-4 right-4" :class="getCardStyles(getLineageColor(item)).text">
                          {{ item.data.arab }}
                      </p>
                      <p class="text-sm opacity-70 line-clamp-2 mt-2">{{ item.data.definisi || '-' }}</p>
                      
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
  </div>
</template>
