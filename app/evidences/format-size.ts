const numberFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** @example formatSize(1_572_864) // "1,5 MB" */
export function formatSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} bytes`;
  }

  const kilobytes = bytes / 1024;
  return kilobytes < 1024
    ? `${numberFormat.format(kilobytes)} KB`
    : `${numberFormat.format(kilobytes / 1024)} MB`;
}
