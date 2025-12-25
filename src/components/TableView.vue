<script setup>
import { useBakatData } from '../composables/useBakatData';

const props = defineProps({
  items: Array
});

const emit = defineEmits(['select']);

const { getLineageColor, getCardStyles, getPolarity } = useBakatData();

const copyTableData = () => {
    const headers = ["Nama", "Arab", "Jalur Sifat", "Kutub", "Definisi Singkat", "Kelompok"];
    const rows = props.items.map(item => {
        const color = getLineageColor(item);
        const style = getCardStyles(color);
        const polarity = getPolarity(item) || "-";
        return [
            item.name,
            item.data.arab || "-",
            style.name,
            polarity,
            item.data.definisi || "-",
            `Group ${item.groupId}`
        ].join("\t");
    });
    
    const txt = [headers.join("\t"), ...rows].join("\n");
    navigator.clipboard.writeText(txt).then(() => {
        alert("Data disalin!"); // Simple alert or could use a toast
    });
};
</script>

<template>
  <div class="view-section">
      <div class="card bg-base-100 shadow-xl overflow-hidden border border-base-200">
            <div class="p-4 flex justify-between items-center bg-base-100 border-b">
                <h3 class="font-bold text-lg">Data Tabel</h3>
                <button class="btn btn-primary btn-sm btn-outline gap-2" @click="copyTableData">
                    <i class="fa-regular fa-copy"></i> Salin
                </button>
            </div>
            <div class="overflow-x-auto h-[70vh]">
                <table class="table table-pin-rows table-zebra w-full" id="data-table-el">
                    <thead>
                        <tr class="bg-base-200 text-base-content">
                            <th>Nama</th>
                            <th>Arab</th>
                            <th>Jalur Sifat</th>
                            <th>Kutub</th>
                            <th>Definisi Singkat</th>
                            <th>Kelompok</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="item in items" :key="item.groupId + item.pillar?.no" @click="emit('select', item)" class="cursor-pointer hover:bg-base-200">
                            <td class="font-bold">{{ item.name }}</td>
                            <td class="font-arab text-lg">{{ item.data.arab || "-" }}</td>
                            <td>
                                <span class="badge badge-sm" :class="getCardStyles(getLineageColor(item)).badge">
                                    {{ getCardStyles(getLineageColor(item)).name }}
                                </span>
                            </td>
                            <td>
                                <span v-if="getPolarity(item)" class="badge badge-sm badge-outline">{{ getPolarity(item) }}</span>
                                <span v-else>-</span>
                            </td>
                            <td>{{ item.data.definisi || "-" }}</td>
                            <td><span class="badge badge-ghost badge-sm">Group {{ item.groupId }}</span></td>
                        </tr>
                    </tbody>
                </table>
            </div>
      </div>
  </div>
</template>
