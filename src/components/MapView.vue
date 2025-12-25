<script setup>
import { onMounted, watch, ref, nextTick } from 'vue';
import { useBakatData } from '../composables/useBakatData';
// Import the SVG file as a raw string
import tb40Svg from '../assets/tb40.svg?raw';

const props = defineProps({
  isMini: Boolean,
  highlightItem: Object,
  filteredItems: Array
});

const emit = defineEmits(['select']);

const { allItems, getLineageColor, getCardStyles, findItem } = useBakatData();
const mapContainer = ref(null);

const injectSvg = () => {
    if (mapContainer.value) {
        mapContainer.value.innerHTML = tb40Svg;
        
        // Post-injection adjustments
        const svg = mapContainer.value.querySelector('svg');
        if (svg) {
            // Ensure width/height responsive if not already
            svg.classList.remove('w-full'); // Remove potentially existing w-full from raw svg or previous logic
            svg.classList.add('w-[95%]', 'lg:w-[95%]', 'h-auto', 'mx-auto');
            if (props.isMini) {
                svg.classList.add('max-h-[300px]');
            }
        }
        
        colorMap();
    }
};

const colorMap = () => {
    if (!mapContainer.value || !allItems.value.length) return;

    // Create a Set of filtered IDs for O(1) lookup if filteredItems is provided
    let filteredIds = null;
    if (props.filteredItems && props.filteredItems.length > 0) {
        filteredIds = new Set(props.filteredItems.map(i => `${i.groupId}-${i.pillar.no}`));
    }
    // If filteredItems is provided but empty, it means no matches from search/filter, so everything should be gray.
    // However, if filteredItems is undefined/null (not passed), we treat it as "show all".
    const hasFilter = props.filteredItems !== undefined && props.filteredItems !== null;

    allItems.value.forEach((item) => {
        // ID format in tb40.svg is "Group.No" example: "2.1", "40.10"
        const id = `${item.groupId}.${item.pillar.no}`;
        const el = mapContainer.value.querySelector(`[id="${id}"]`);
        
        if (el) {
            el.classList.add('map-shape');
            
            // Determine Color
            let colorCode = 'gray'; // Default to gray (filtered out)
            
            // Check if item should be colored
            // If no filter is active (hasFilter is false), show everything.
            // If filter IS active, check if item is in the filtered set.
            const itemUid = `${item.groupId}-${item.pillar.no}`;
            const isMatch = !hasFilter || (filteredIds && filteredIds.has(itemUid));

            if (isMatch) {
                colorCode = getLineageColor(item);
            }

            const styles = getCardStyles(colorCode);

            // Apply Fill
            if (item.groupId === "2") {
                // Group 2 Special Handling
                if (isMatch) {
                     el.setAttribute("fill", item.pillar.no === "1" ? "#9333ea" : "#06b6d4");
                     el.setAttribute("fill-opacity", "0.2");
                } else {
                     // Filtered out Group 2 -> Gray with low opacity
                     el.setAttribute("fill", "#e5e7eb"); // Gray-200 equivalent
                     el.setAttribute("fill-opacity", "0.2");
                }
            } else {
                el.setAttribute("fill", styles.hex);
                el.setAttribute("fill-opacity", "1");
            }
            
            // Tooltip (title)
            let title = el.querySelector("title");
            if (!title) {
                title = document.createElementNS("http://www.w3.org/2000/svg", "title");
                el.appendChild(title);
            }
            title.textContent = item.name;
        }
    });

    handleHighlight();
};

const handleHighlight = () => {
    if (!mapContainer.value) return;
    
    // Clear previous
    const previous = mapContainer.value.querySelectorAll('.map-highlight');
    previous.forEach(el => el.classList.remove('map-highlight'));

    if (props.highlightItem) {
        const id = `${props.highlightItem.groupId}.${props.highlightItem.pillar.no}`;
        const el = mapContainer.value.querySelector(`[id="${id}"]`);
        if (el) {
            el.classList.add('map-highlight');
            if(props.isMini) {
                 el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
            }
        }
    }
}

const handleMapClick = (e) => {
    // We allow selection even in mini mode now
    // if (props.isMini) return;

    const target = e.target.closest('.map-shape');
    if (target) {
        const id = target.id; // "Group.No"
        const parts = id.split('.');
        if (parts.length === 2) {
            const group = parts[0];
            const no = parts[1];
            const item = findItem(group, no);
            if (item) {
                emit('select', item);
            }
        }
    }
};

watch(allItems, () => {
    nextTick(colorMap);
}, { deep: true });

watch(() => props.filteredItems, () => {
    nextTick(colorMap);
}, { deep: true });

watch(() => props.highlightItem, () => {
  nextTick(handleHighlight);
});

onMounted(() => {
    injectSvg();
});
</script>

<template>
  <div class="w-full flex justify-center overflow-x-auto bg-base-100 rounded-box relative" 
       :class="isMini ? '' : 'min-h-[300px]'"
       @click="handleMapClick">
    
    <div ref="mapContainer" class="w-full h-full flex justify-center">
        <!-- SVG will be injected here -->
    </div>
  </div>
</template>
