import { ref } from 'vue';
import calculationData from '../assets/calculation.json';

const allItems = ref([]);
const rawData = ref({});
const loading = ref(false);
const error = ref(null);

export function useBakatData() {

    // Helpers
    const findItem = (group, no) => {
        if (!rawData.value[group]) return null;
        return rawData.value[group].find((i) => i.pillar && i.pillar.no === no);
    };

    const getLineageColor = (item) => {
        let queue = [item];
        let visited = new Set();
        while (queue.length > 0) {
            let curr = queue.shift();
            const uid = curr.groupId + "-" + (curr.pillar ? curr.pillar.no : "x");
            if (visited.has(uid)) continue;
            visited.add(uid);

            // Level 0: Direct Roots (Group 3)
            if (curr.groupId === "3") {
                if (curr.pillar.no === "1") return "red";
                if (curr.pillar.no === "2") return "yellow";
                if (curr.pillar.no === "3") return "green";
            }

            // Level 1: Intermediate Validator (Group 6)
            // Groups 18 and 40 descend from here.
            if (curr.groupId === "6") {
                const no = parseInt(curr.pillar.no);
                if ([1, 4].includes(no)) return "red";
                if ([2, 5].includes(no)) return "yellow";
                if ([3, 6].includes(no)) return "green";
            }

            if (curr.parents && curr.parents.length > 0) {
                curr.parents.forEach((p) => {
                    const parentItem = findItem(p.group, p.no);
                    if (parentItem) queue.push(parentItem);
                });
            }
        }
        return "gray";
    };

    const getPolarity = (item) => {
        let queue = [item];
        let visited = new Set();
        while (queue.length > 0) {
            let curr = queue.shift();
            const uid = curr.groupId + "-" + (curr.pillar ? curr.pillar.no : "x");
            if (visited.has(uid)) continue;
            visited.add(uid);

            // Level 0: Direct Roots (Group 2)
            if (curr.groupId === "2") {
                if (curr.pillar.no === "1") return "Introvert";
                if (curr.pillar.no === "2") return "Extrovert";
            }

            // Level 1: Intermediate Validator (Group 6)
            // Groups 18 and 40 descend from here.
            if (curr.groupId === "6") {
                const no = parseInt(curr.pillar.no);
                if (no >= 1 && no <= 3) return "Introvert";
                if (no >= 4 && no <= 6) return "Extrovert";
            }

            if (curr.parents && curr.parents.length > 0) {
                curr.parents.forEach((p) => {
                    const parentItem = findItem(p.group, p.no);
                    if (parentItem) queue.push(parentItem);
                });
            }
        }
        return null;
    };

    const getCardStyles = (color) => {
        switch (color) {
            case "red":
                return {
                    border: "border-l-4 border-l-red-500",
                    badge: "badge-error text-white",
                    text: "text-red-600",
                    hex: "#f87171",
                    name: "Karsa",
                };
            case "yellow":
                return {
                    border: "border-l-4 border-l-yellow-500",
                    badge: "badge-warning text-black",
                    text: "text-yellow-600",
                    hex: "#facc15",
                    name: "Cipta",
                };
            case "green":
                return {
                    border: "border-l-4 border-l-green-500",
                    badge: "badge-success text-white",
                    text: "text-green-600",
                    hex: "#4ade80",
                    name: "Rasa",
                };
            default:
                return {
                    border: "border-l-4 border-l-base-300",
                    badge: "badge-ghost",
                    text: "text-base-content",
                    hex: "#d1d5db",
                    name: "Umum",
                };
        }
    };

    const fetchData = () => {
        loading.value = true;
        error.value = null;
        try {
            const jsonData = calculationData;

            let pillarsList = [];
            // Case A: Nested Structure (parts.tb40.pillars)
            if (jsonData.parts?.tb40?.pillars && Array.isArray(jsonData.parts.tb40.pillars)) {
                pillarsList = jsonData.parts.tb40.pillars;
            }
            // Case B: Group-Keyed Object
            else if (jsonData["2"] && Array.isArray(jsonData["2"])) {
                Object.keys(jsonData).forEach((k) => {
                    if (Array.isArray(jsonData[k])) {
                        jsonData[k].forEach((i) => {
                            i.groupId = k;
                            pillarsList.push(i);
                        });
                    }
                });
            }
            // Case C: Flat Array
            else if (Array.isArray(jsonData)) {
                pillarsList = jsonData;
            }
            // Case D: Fallback
            else {
                Object.values(jsonData).forEach((val) => {
                    if (Array.isArray(val) && val.length > 0 && val[0].pillar) {
                        pillarsList = pillarsList.concat(val);
                    }
                });
            }

            // NORMALIZE DATA
            allItems.value = [];
            rawData.value = {};

            pillarsList.forEach((item) => {
                if (!item.groupId && item.pillar?.group) {
                    item.groupId = item.pillar.group;
                }
                if (item.groupId) {
                    allItems.value.push(item);
                    if (!rawData.value[item.groupId]) rawData.value[item.groupId] = [];
                    rawData.value[item.groupId].push(item);
                }
            });

        } catch (err) {
            console.error(err);
            error.value = err.message || "Terjadi kesalahan saat memuat data.";
        } finally {
            loading.value = false;
        }
    };

    return {
        allItems,
        rawData,
        loading,
        error,
        fetchData,
        findItem,
        getLineageColor,
        getPolarity,
        getCardStyles
    };
}
