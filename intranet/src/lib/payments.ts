import type { PaymentMethod } from '@/types';

export interface PaymentMethodOption {
  value: PaymentMethod;
  label: string;
}

export const PAYMENT_METHOD_OPTIONS: PaymentMethodOption[] = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'transferencia', label: 'Transferencia' },
  { value: 'yape', label: 'Yape' },
  { value: 'plin', label: 'Plin' },
  { value: 'tarjeta', label: 'Tarjeta' },
  { value: 'deposito', label: 'Depósito' },
];

// Medios disponibles para el pago en línea simulado de las familias.
export const ONLINE_PAYMENT_METHOD_OPTIONS = PAYMENT_METHOD_OPTIONS.filter(
  (option) => option.value !== 'efectivo' && option.value !== 'deposito',
);

const LABELS: Record<PaymentMethod, string> = {
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
  yape: 'Yape',
  plin: 'Plin',
  tarjeta: 'Tarjeta',
  deposito: 'Depósito',
};

export function paymentMethodLabel(method?: PaymentMethod): string {
  return method ? LABELS[method] : 'No registrado';
}
