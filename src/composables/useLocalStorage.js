import { ref, watchEffect } from 'vue';

export function useLocalStorage(key, defaultValue) {
    const storedValue = localStorage.getItem(key);
    const value = ref(storedValue ? JSON.parse(storedValue) : defaultValue);

    watchEffect(() => {
        localStorage.setItem(key, JSON.stringify(value.value));
    });

    return value;
}