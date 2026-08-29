// ============================================================================
// FORMATTERS & INPUT MASKS UTILITIES (CONTROLLER 3D)
// ============================================================================

/**
 * Formata telefone / WhatsApp no padrão brasileiro: (11) 98765-4321 ou (11) 8765-4321
 */
export const maskPhone = (value: string): string => {
  if (!value) return '';
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) {
    return digits.length > 0 ? `(${digits}` : '';
  }
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
};

/**
 * Formata documento dinamicamente para CPF (11 dígitos) ou CNPJ (14 dígitos)
 */
export const maskDocument = (value: string): string => {
  if (!value) return '';
  const digits = value.replace(/\D/g, '').slice(0, 14);
  if (digits.length <= 11) {
    // CPF: 000.000.000-00
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
  } else {
    // CNPJ: 00.000.000/0000-00
    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12, 14)}`;
  }
};

/**
 * Validação simples de formato de e-mail
 */
export const isValidEmail = (email: string): boolean => {
  if (!email || email.trim() === '') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

/**
 * Validação de telefone (mínimo 10 dígitos com DDD)
 */
export const isValidPhone = (phone: string): boolean => {
  if (!phone) return true; // campo opcional
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 11;
};

/**
 * Sanitiza números positivos para inputs de preço/peso/tempo
 */
export const parsePositiveFloat = (val: string | number, fallback = 0, max?: number): number => {
  if (typeof val === 'number') {
    if (isNaN(val) || val < 0) return fallback;
    return max !== undefined ? Math.min(val, max) : val;
  }
  const parsed = parseFloat(String(val).replace(',', '.'));
  if (isNaN(parsed) || parsed < 0) return fallback;
  return max !== undefined ? Math.min(parsed, max) : parsed;
};

/**
 * Safely parses any number, weight or Brazilian currency string:
 * - "200.0g" -> 200.0
 * - "200,00g" -> 200.0
 * - "200g" -> 200
 * - "R$ 1.250,50" -> 1250.50
 * - "R$ 40,00" -> 40.00
 * - "R$ 40.00" -> 40.00
 * - 200 -> 200
 */
export const parseNumberBR = (val: string | number | undefined | null): number => {
  if (val === undefined || val === null || val === '') return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;

  let str = String(val).trim();
  // Remove non-numeric characters except dots, commas, minus and digits
  str = str.replace(/[R$\sga-zA-Z]/g, '');

  if (!str) return 0;

  // If contains both dot and comma (e.g. 1.250,50): dot is thousands, comma is decimal
  if (str.includes('.') && str.includes(',')) {
    str = str.replace(/\./g, '').replace(',', '.');
  } 
  // If contains only comma (e.g. 200,00 or 40,5): comma is decimal
  else if (str.includes(',')) {
    str = str.replace(',', '.');
  }
  // If contains only dot (e.g. 200.00 or 200.0 or 7.7): dot is decimal separator, preserve it!

  const parsed = parseFloat(str);
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Safely parses hours string (e.g. "7.7h", "7,7h", "1h 30m", 7.7) -> 7.7
 */
export const parseHoursBR = (hStr: string | number | undefined | null): number => {
  if (hStr === undefined || hStr === null || hStr === '') return 0;
  if (typeof hStr === 'number') return isNaN(hStr) ? 0 : hStr;
  const str = String(hStr).toLowerCase();
  if (str.includes('h') && str.includes('m')) {
    const parts = str.split('h');
    const h = parseNumberBR(parts[0]);
    const m = parseNumberBR(parts[1].replace('m', '').replace('min', ''));
    return h + (m / 60);
  }
  return parseNumberBR(str);
};

/**
 * Formata moeda BRL (R$ 1.234,56)
 */
export const formatBRL = (val: number | string): string => {
  const num = typeof val === 'number' ? val : parseNumberBR(val);
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

