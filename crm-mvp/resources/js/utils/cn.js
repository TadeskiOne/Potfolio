import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export function formatCurrency(amount, currency = 'UAH') {
    return new Intl.NumberFormat('uk-UA', {
        style: 'currency',
        currency,
    }).format(amount);
}

export function formatDate(date, options = {}) {
    const defaultOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        ...options,
    };
    return new Date(date).toLocaleDateString('uk-UA', defaultOptions);
}

export function formatDateTime(date) {
    return formatDate(date, {
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function truncate(str, length = 50) {
    if (!str) return '';
    return str.length > length ? `${str.substring(0, length)}...` : str;
}
