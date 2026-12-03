// URL del webhook de n8n (flujo "Entrevalles - API app vendedores").
// Se puede cambiar al compilar con la variable VITE_API_URL (en GitHub: Settings > Variables > API_URL).
export const API_URL: string =
  (import.meta.env.VITE_API_URL as string | undefined) || 'https://n8n.aicanijo.com/webhook/entrevalles-app';

// Cada cuánto se recarga la lista mientras la app está abierta
export const RECARGA_MS = 2 * 60 * 1000;
