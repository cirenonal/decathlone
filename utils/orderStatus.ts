const labels: Record<string, string> = {
  confirmed: 'Onaylandı',
}

export function orderStatusLabel(status: string) {
  return labels[status] || status
}
