import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Download,
  FileUp,
  Receipt,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import type { Invoice, InvoiceStatus, PaymentMethod } from '@/types';
import { useCurrentUser } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { useFamilyStore } from '@/store/familyStore';
import { getGuardianChildren, getStudentBalance } from '@/data/selectors';
import { formatDate, formatMoney, TODAY_ISO } from '@/lib/format';
import {
  ONLINE_PAYMENT_METHOD_OPTIONS,
  paymentMethodLabel,
} from '@/lib/payments';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { StatCard } from '@/components/ui/StatCard';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Field, inputStyles, selectStyles } from '@/components/ui/Field';
import { ChildTabs } from '@/components/domain/ChildTabs';
import { cn } from '@/lib/cn';

const STATUS_META: Record<InvoiceStatus, { label: string; tone: BadgeTone }> = {
  pagado: { label: 'Pagado', tone: 'green' },
  pendiente: { label: 'Pendiente', tone: 'gold' },
  vencido: { label: 'Vencido', tone: 'red' },
};

export function PaymentsPage() {
  const user = useCurrentUser();
  const db = useDataStore();
  const payInvoice = useDataStore((state) => state.payInvoice);
  const attachReceipt = useDataStore((state) => state.attachReceipt);
  const selectedId = useFamilyStore((state) => state.selectedStudentId);

  const [tab, setTab] = useState('pendientes');
  const [payRow, setPayRow] = useState<Invoice | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('tarjeta');
  const [receiptRow, setReceiptRow] = useState<Invoice | null>(null);
  const [receiptName, setReceiptName] = useState('');
  const [banner, setBanner] = useState<string | null>(null);

  if (!user) return null;

  const children = getGuardianChildren(db, user.profileId);
  if (children.length === 0) return null;

  const child = children.find((item) => item.id === selectedId) ?? children[0];
  const balance = getStudentBalance(db, child.id);
  const pending = balance.invoices.filter((invoice) => invoice.status !== 'pagado');
  const paid = balance.invoices.filter((invoice) => invoice.status === 'pagado');
  const filtered =
    tab === 'pendientes' ? pending : tab === 'pagadas' ? paid : balance.invoices;
  const nextDue = pending
    .filter((invoice) => invoice.status !== 'pagado')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];

  const confirmPay = () => {
    if (!payRow) return;
    payInvoice(payRow.id, method);
    setBanner(
      `Pago registrado con ${paymentMethodLabel(method)}: ${payRow.concept.toLowerCase()} de ${
        payRow.period
      } por ${formatMoney(payRow.amount)}. La boleta quedó disponible.`,
    );
    setPayRow(null);
    setMethod('tarjeta');
  };

  const confirmReceipt = () => {
    if (!receiptRow || !receiptName.trim()) return;
    attachReceipt(receiptRow.id, receiptName.trim());
    setBanner(
      `Comprobante enviado para ${receiptRow.period}. Administración lo revisará en 24 horas hábiles.`,
    );
    setReceiptRow(null);
    setReceiptName('');
  };

  const download = (invoice: Invoice) => {
    setBanner(`Boleta ${invoice.receipt ?? invoice.number} descargada (simulación).`);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Familia · Administración"
        title="Pagos y estado de cuenta"
        description={`Matrícula, pensiones y talleres de ${child.firstName}. Paga en línea (simulado) o sube tu comprobante.`}
      />

      <ChildTabs className="mb-4" />

      {banner && (
        <Card className="mb-4 flex items-start gap-3 border-success/25 bg-success-soft/60 p-3.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-success">Operación registrada</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink">{banner}</p>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Cerrar aviso"
            className="text-success/70 transition hover:text-success"
          >
            <X className="h-4 w-4" />
          </button>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Saldo pendiente"
          value={formatMoney(balance.pending)}
          hint={`${pending.length} cuota(s) por regularizar`}
          icon={Wallet}
          tone={balance.overdue > 0 ? 'red' : 'amber'}
        />
        <StatCard
          label="Monto vencido"
          value={formatMoney(balance.overdue)}
          hint={balance.overdue > 0 ? 'Regulariza para evitar bloqueos' : 'Sin cuotas vencidas'}
          icon={AlertTriangle}
          tone={balance.overdue > 0 ? 'red' : 'green'}
        />
        <StatCard
          label="Pagado en 2026"
          value={formatMoney(balance.paid)}
          hint={`de ${formatMoney(balance.billed)} facturados`}
          icon={Receipt}
          tone="green"
        />
        <StatCard
          label="Próximo vencimiento"
          value={nextDue ? formatDate(nextDue.dueDate) : '—'}
          hint={nextDue ? `${nextDue.period} · ${formatMoney(nextDue.amount)}` : 'Todo al día'}
          icon={CreditCard}
          tone={nextDue?.status === 'vencido' ? 'red' : 'blue'}
        />
      </div>

      <Card className="mt-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Estado de cuenta {db.schoolYear.year}</CardTitle>
          <Badge tone={balance.overdue > 0 ? 'red' : 'green'}>
            {balance.overdue > 0 ? 'Con cuotas vencidas' : 'Cuenta al día'}
          </Badge>
        </div>
        <ProgressBar
          className="mt-3"
          label="Avance de pagos del año escolar"
          value={balance.billed === 0 ? 100 : (balance.paid / balance.billed) * 100}
          tone="green"
        />
        {balance.overdue > 0 && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-danger-soft/70 px-3 py-2 text-[11px] leading-relaxed text-danger">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Hay {formatMoney(balance.overdue)} en cuotas vencidas. Puedes usar el pago en línea
            simulado o subir el comprobante de tu transferencia.
          </p>
        )}
      </Card>

      <Card className="mt-4 p-4 sm:p-5">
        <Tabs
          className="mb-3 flex-nowrap overflow-x-auto"
          items={[
            { value: 'pendientes', label: 'Pendientes', count: pending.length },
            { value: 'pagadas', label: 'Pagadas', count: paid.length },
            { value: 'todas', label: 'Todas', count: balance.invoices.length },
          ]}
          value={tab}
          onChange={setTab}
          ariaLabel="Filtrar cuotas"
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="Sin cuotas en esta vista"
            description="Cuando se genere la próxima pensión aparecerá aquí."
          />
        ) : (
          <ul className="divide-y divide-line">
            {filtered.map((invoice) => {
              const meta = STATUS_META[invoice.status];
              const overdue = invoice.status === 'vencido';
              return (
                <li key={invoice.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <span
                      className={cn(
                        'grid h-10 w-10 shrink-0 place-items-center rounded-xl',
                        invoice.status === 'pagado' && 'bg-success-soft text-success',
                        invoice.status === 'pendiente' && 'bg-gold-50 text-gold-deep',
                        overdue && 'bg-danger-soft text-danger',
                      )}
                    >
                      <Receipt className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold text-navy">
                          {invoice.concept} · {invoice.period}
                        </p>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        {invoice.receipt && invoice.status !== 'pagado' && (
                          <Badge tone="blue">Comprobante adjunto</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-[10.5px] text-muted">
                        N.º {invoice.number} · vence el {formatDate(invoice.dueDate)}
                        {invoice.paidAt ? ` · pagado el ${formatDate(invoice.paidAt)}` : ''}
                        {invoice.status === 'pagado' && invoice.paymentMethod
                          ? ` · ${paymentMethodLabel(invoice.paymentMethod)}`
                          : ''}
                      </p>
                      {invoice.receipt && (
                        <p className="mt-0.5 truncate text-[10px] text-muted">
                          Archivo: {invoice.receipt}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                      <p className="font-display text-base font-bold text-navy">
                        {formatMoney(invoice.amount)}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 print:hidden">
                        {invoice.status !== 'pagado' && (
                          <>
                            <Button
                              size="sm"
                              variant={overdue ? 'primary' : 'gold'}
                              onClick={() => {
                                setPayRow(invoice);
                                setMethod('tarjeta');
                              }}
                            >
                              <CreditCard className="h-3.5 w-3.5" /> Pagar
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setReceiptRow(invoice);
                                setReceiptName('');
                              }}
                            >
                              <Upload className="h-3.5 w-3.5" /> Comprobante
                            </Button>
                          </>
                        )}
                        {invoice.receipt && (
                          <Button size="sm" variant="ghost" onClick={() => download(invoice)}>
                            <Download className="h-3.5 w-3.5" /> Boleta
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Modal
        open={payRow !== null}
        onClose={() => setPayRow(null)}
        title="Pago en línea (simulado)"
        description={
          payRow
            ? `${payRow.concept} · ${payRow.period} · vence el ${formatDate(payRow.dueDate)}`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayRow(null)}>
              Cancelar
            </Button>
            <Button onClick={confirmPay}>
              <CreditCard className="h-4 w-4" /> Confirmar pago
            </Button>
          </>
        }
      >
        {payRow && (
          <div className="space-y-4">
            <div className="rounded-xl bg-navy p-4 text-white">
              <p className="text-[10px] font-bold uppercase tracking-wide text-gold">
                Total a pagar
              </p>
              <p className="mt-1 font-display text-2xl font-bold">{formatMoney(payRow.amount)}</p>
              <p className="mt-1 text-[10.5px] text-white/60">
                {child.fullName} · {payRow.period} · N.º {payRow.number}
              </p>
            </div>
            <Field label="Medio de pago" htmlFor="pay-method">
              <select
                id="pay-method"
                value={method}
                onChange={(event) => setMethod(event.target.value as PaymentMethod)}
                className={selectStyles}
              >
                {ONLINE_PAYMENT_METHOD_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            {method === 'tarjeta' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Número de tarjeta" htmlFor="pay-card" className="sm:col-span-2">
                  <input
                    id="pay-card"
                    inputMode="numeric"
                    placeholder="4111 1111 1111 1111"
                    className={inputStyles}
                  />
                </Field>
                <Field label="Vencimiento" htmlFor="pay-exp">
                  <input id="pay-exp" placeholder="MM/AA" className={inputStyles} />
                </Field>
                <Field label="CVV" htmlFor="pay-cvv">
                  <input id="pay-cvv" placeholder="123" className={inputStyles} />
                </Field>
              </div>
            )}
            {method !== 'tarjeta' && (
              <p className="rounded-xl bg-cream/70 px-3 py-2.5 text-[11px] leading-relaxed text-muted">
                {method === 'transferencia'
                  ? 'Al confirmar se generará el número de operación y podrás descargar tu boleta. En producción se mostrarían los datos de la cuenta del colegio.'
                  : 'Escanea el código QR del colegio con Yape o Plin. Al confirmar, la boleta queda disponible.'}
              </p>
            )}
            <p className="text-[10px] leading-relaxed text-muted">
              Demostración: no se procesa ningún cargo real ni se solicitan datos bancarios
              verdaderos.
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={receiptRow !== null}
        onClose={() => setReceiptRow(null)}
        title="Subir comprobante de pago"
        description={
          receiptRow
            ? `${receiptRow.concept} · ${receiptRow.period} · ${formatMoney(receiptRow.amount)}`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setReceiptRow(null)}>
              Cancelar
            </Button>
            <Button onClick={confirmReceipt} disabled={!receiptName.trim()}>
              <Upload className="h-4 w-4" /> Enviar comprobante
            </Button>
          </>
        }
      >
        {receiptRow && (
          <div className="space-y-4">
            <p className="rounded-xl bg-cream/70 px-3 py-2.5 text-[11px] leading-relaxed text-muted">
              Adjunta la imagen o PDF del voucher. Administración validará el pago y actualizará
              el estado de la cuota.
            </p>
            <Field label="Archivo del comprobante" htmlFor="receipt-file">
              <label
                htmlFor="receipt-file"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line bg-cream/40 px-4 py-6 text-center transition hover:border-blue/40 hover:bg-blue-light/20"
              >
                <FileUp className="h-6 w-6 text-navy/70" />
                <span className="text-xs font-semibold text-navy">
                  {receiptName || 'Selecciona el voucher'}
                </span>
                <span className="text-[10px] text-muted">PDF, JPG o PNG · hasta 10 MB</span>
                <input
                  id="receipt-file"
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) setReceiptName(file.name);
                  }}
                />
              </label>
            </Field>
            <p className="flex items-center gap-1.5 text-[10px] text-muted">
              <AlertTriangle className="h-3 w-3" /> Revisa que el monto y la fecha del voucher
              coincidan con la cuota.
            </p>
          </div>
        )}
      </Modal>

      <p className="mt-3 text-[10px] text-muted">
        Fecha de consulta: {formatDate(TODAY_ISO)}. Los montos se expresan en soles (PEN).
      </p>
    </div>
  );
}