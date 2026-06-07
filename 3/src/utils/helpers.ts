export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export const calculateProgress = (current: number, total: number): number => {
  if (total <= 0) return 0
  return Math.min(100, (current / total) * 100)
}

export const isCompleted = (current: number, total: number): boolean => {
  return current >= total && total > 0
}
