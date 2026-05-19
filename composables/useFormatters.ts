export const useFormatters = () => {
  const formatRp = (val: number | string): string =>
    new Intl.NumberFormat('id-ID', {
      style:                 'currency',
      currency:              'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(val))

  const formatDate = (val: string | Date): string =>
    new Date(val).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })

  const formatDateShort = (val: string | Date): string =>
    new Date(val).toLocaleDateString('id-ID', {
      day:   '2-digit',
      month: 'short',
      year:  'numeric',
    })

  const padQueue = (n: number | string): string =>
    String(n).padStart(3, '0')

  return { formatRp, formatDate, formatDateShort, padQueue }
}
