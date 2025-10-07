import { ref, onUnmounted } from 'vue';

export function useDebounce(value, delay = 300) {
    const debouncedValue = ref(value);
    let timeoutId;

    const updateDebouncedValue = (newValue) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            debouncedValue.value = newValue;
        }, delay);
    };

    onUnmounted(() => clearTimeout(timeoutId));

    return { debouncedValue, updateDebouncedValue };
}