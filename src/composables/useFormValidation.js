import { ref } from 'vue';

export function useFormValidation() {
    const errors = ref({});

    const validateEmail = (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };

    const validateField = (field, value, rules) => {
        errors.value[field] = [];

        if (rules.required && !value) {
            errors.value[field].push('Campo obrigatório');
        }

        if (rules.email && !validateEmail(value)) {
            errors.value[field].push('E-mail inválido');
        }
    };

    return { errors, validateField };
}