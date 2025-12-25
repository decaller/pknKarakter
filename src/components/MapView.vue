<script setup>
import { onMounted, watch, ref, nextTick } from 'vue';
import { useBakatData } from '../composables/useBakatData';
// Import the SVG file as a raw string
import tb40Svg from '../assets/tb40.svg?raw';

const props = defineProps({
  isMini: Boolean,
  highlightItem: Object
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

    allItems.value.forEach((item) => {
        // ID format in tb40.svg is "Group.No" example: "2.1", "40.10"
        // We use querySelector with attribute selector to handle numeric IDs
        const id = `${item.groupId}.${item.pillar.no}`;
        // Escape logic or just attribute selector
        const el = mapContainer.value.querySelector(`[id="${id}"]`);
        
        if (el) {
            // Add interaction class
            el.classList.add('map-shape');
            // Remove previous template fills if any (they have some {{}} garbage or defaults)
            
            const colorCode = getLineageColor(item);
            const styles = getCardStyles(colorCode);

            if (item.groupId === "2") {
                el.setAttribute("fill", item.pillar.no === "1" ? "#9333ea" : "#06b6d4");
                el.setAttribute("fill-opacity", "0.2");
            } else {
                el.setAttribute("fill", styles.hex);
                // Reset opacity if template had it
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
