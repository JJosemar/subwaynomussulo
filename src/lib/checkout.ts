export const checkoutProduct = { name: "Verificação Subway Surf", price: 4500, currency: "Kz" } as const;

export function validateReceipt(file: { size: number; type: string }) {
  if (!["image/jpeg", "image/png", "application/pdf"].includes(file.type)) return "Escolha um ficheiro JPG, PNG ou PDF.";
  if (file.size === 0 || file.size > 5 * 1024 * 1024) return "O comprovativo deve ter entre 1 byte e 5 MB.";
  return null;
}