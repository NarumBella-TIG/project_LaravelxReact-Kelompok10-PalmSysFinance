export function formatRupiah(value) {
    const number = Math.round(Number(value) || 0);
    const sign = number < 0 ? '-' : '';

    return `${sign}Rp ${Math.abs(number).toLocaleString('id-ID')}`;
}

export function formatDate(value) {
    if (!value) return '';

    return new Date(value).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}
