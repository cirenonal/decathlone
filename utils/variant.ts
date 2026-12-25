/** Katalogdaki "Mavi_Gri" gibi alt çizgili renk ve beden adlarını okunur hale getirir. */
export function formatVariantOption(value: string): string {
  return value.replace(/_/g, ' / ')
}
