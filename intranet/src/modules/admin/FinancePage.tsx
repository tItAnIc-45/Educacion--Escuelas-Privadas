import { useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Download,
  Receipt,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import type { Invoice, InvoiceStatus, PaymentMethod } from '@/types';
import { useDataStore } from '@/store/dataStore';
import {
  getFinanceSummary,
  getGuardian,
  getOverdueSummary,
  getSection,
} from '@/data/selectors';
import { formatDate, formatMoney, formatPercent } from '@/lib/format';
import { PAYMENT_METHOD_OPTIONS, paymentMethodLabel } from '@/lib/payments';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Tabs } from '@/components/ui/Tabs';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Field, selectStyles } from '@/components/ui/Field';

const STATUS_META: Record<InvoiceStatus, { label: string; tone: BadgeTone }> = {
  pagado: { label: 'Pagado', tone: 'green' },
  pendiente: { label: 'Pendiente', tone: 'gold' },
  vencido: { label: 'Vencido', tone: 'red' },
};

export function FinancePage() {
  const db = useDataStore();
  const payInvoice = useDataStore((state) => state.payInvoice);
  const sendPaymentReminders = useDataStore((state) => state.sendPaymentReminders);

  const [tab, setTab] = useState('cuotas');
  const [statusFilter, setStatusFilter] = useState<'todas' | InvoiceStatus>('todas');
  const [banner, setBanner] = useState<string | null>(null);
  const [payRow, setPayRow] = useState<Invoice | null>(null);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('efectivo');

  const finance = getFinanceSummary(db);
  const overdue = getOverdueSummary(db);
  const familiesWithDebt = new Set(
    overdue.rows.flatMap(({ student }) => student.guardianIds),
  ).size;

  const filteredInvoices =
    statusFilter === 'todas'
      ? db.invoices
      : db.invoices.filter((invoice) => invoice.status === statusFilter);

  const orderedInvoices = [...filteredInvoices].sort(
    (a, b) => b.dueDate.localeCompare(a.dueDate) || a.number.localeCompare(b.number),
  );

  const exportCsv = () => {
    const header = [
      'Estudiante',
      'Sección',
      'Número',
      'Concepto',
      'Periodo',
      'Vencimiento',
      'Monto',
      'Estado',
      'Medio de pago',
    ];
    const lines = db.invoices.map((invoice) => {
      const student = db.students.find((item) => item.id === invoice.studentId);
      const section = student ? getSection(db, student.sectionId) : null;
      return [
        student?.fullName ?? '',
        section?.name ?? '',
        invoice.number,
        invoice.concept,
        invoice.period,
        invoice.dueDate,
        String(invoice.amount),
        STATUS_META[invoice.status].label,
        invoice.paymentMethod ? paymentMethodLabel(invoice.paymentMethod) : '',
      ];
    });
    const csv = [header, ...lines]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `finanzas-${db.schoolYear.year}-isaac-newton.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setBanner('Reporte de finanzas exportado en formato CSV.');
  };

  const remindAll = () => {
    const count = sendPaymentReminders();
    setBanner(
      count === 0
        ? 'No hay familias con pagos pendientes.'
        : `Se enviaron recordatorios a ${count} familia(s) con cuotas pendientes.`,
    );
  };

  const confirmPayment = () => {
    if (!payRow) return;
    const methodLabel = paymentMethodLabel(payMethod);
    payInvoice(payRow.id, payMethod);
    setBanner(
      `Pago registrado (${methodLabel}): ${payRow.concept.toLowerCase()} de ${
        payRow.period
      } · ${formatMoney(payRow.amount)}.`,
    );
    setPayRow(null);
    setPayMethod('efectivo');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Dirección · Administración"
        title="Finanzas y pensiones"
        description="Cobranza del año, conciliación de cuotas y reporte de morosidad por familia."
        actions={
          <>
            <Button variant="secondary" onClick={exportCsv}>
              <Download className="h-4 w-4" /> Exportar CSV
            </Button>
            <Button variant="gold" onClick={remindAll}>
              <BellRing className="h-4 w-4" /> Recordatorios
            </Button>
          </>
        }
      />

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
          label="Total emitido"
          value={formatMoney(finance.billed)}
          hint={`${db.invoices.length} cuotas del año escolar`}
          icon={Receipt}
          tone="navy"
        />
        <StatCard
          label="Recaudado"
          value={formatMoney(finance.paid)}
          hint={`${formatPercent(finance.collectionRate)} del total emitido`}
          icon={TrendingUp}
          tone="green"
          footer={<ProgressBar value={finance.collectionRate} tone="green" />}
        />
        <StatCard
          label="Por cobrar"
          value={formatMoney(finance.pending)}
          hint={`${db.invoices.filter((invoice) => invoice.status !== 'pagado').length} cuotas pendientes`}
          icon={Wallet}
          tone="amber"
        />
        <StatCard
          label="Morosidad"
          value={formatMoney(finance.overdue)}
          hint={`${overdue.count} cuotas vencidas · ${familiesWithDebt} familia(s)`}
          icon={AlertTriangle}
          tone={finance.overdue > 0 ? 'red' : 'green'}
        />
      </div>

      <Card className="mt-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Cobranza del año {db.schoolYear.year}</CardTitle>
          <Badge tone={finance.overdue > 0 ? 'red' : 'green'}>
            {finance.overdue > 0 ? 'Con cuotas vencidas' : 'Cobranza al día'}
          </Badge>
        </div>
        <ProgressBar
          className="mt-3"
          label="Avance de recaudación"
          value={finance.collectionRate}
          tone="green"
        />
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl bg-cream/50 px-3 py-2 text-[10.5px] text-muted">
            <span className="font-semibold text-navy">{formatMoney(finance.paid)}</span> cobrados
          </div>
          <div className="rounded-xl bg-cream/50 px-3 py-2 text-[10.5px] text-muted">
            <span className="font-semibold text-navy">{formatMoney(finance.pending)}</span> por
            cobrar
          </div>
          <div className="rounded-xl bg-cream/50 px-3 py-2 text-[10.5px] text-muted">
            <span className="font-semibold text-navy">{formatMoney(finance.overdue)}</span> vencidos
          </div>
        </div>
      </Card>

      <Card className="mt-4 p-4 sm:p-5">
        <Tabs
          className="mb-3 flex-nowrap overflow-x-auto"
          items={[
            { value: 'cuotas', label: 'Cuotas', count: db.invoices.length },
            { value: 'morosidad', label: 'Morosidad', count: overdue.rows.length },
            { value: 'conceptos', label: 'Conceptos', count: db.schoolYear.paymentConcepts.length },
          ]}
          value={tab}
          onChange={setTab}
          ariaLabel="Sección de finanzas"
        />

        {tab === 'cuotas' && (
          <>
            <Tabs
              className="mb-3 flex-nowrap overflow-x-auto"
              items={[
                { value: 'todas', label: 'Todas', count: db.invoices.length },
                {
                  value: 'pendiente',
                  label: 'Pendientes',
                  count: db.invoices.filter((invoice) => invoice.status === 'pendiente').length,
                },
                {
                  value: 'vencido',
                  label: 'Vencidas',
                  count: db.invoices.filter((invoice) => invoice.status === 'vencido').length,
                },
                {
                  value: 'pagado',
                  label: 'Pagadas',
                  count: db.invoices.filter((invoice) => invoice.status === 'pagado').length,
                },
              ]}
              value={statusFilter}
              onChange={(value) => setStatusFilter(value as 'todas' | InvoiceStatus)}
              ariaLabel="Filtrar cuotas por estado"
            />

            {orderedInvoices.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title="Sin cuotas en esta vista"
                description="Cambia el filtro para revisar otras cuotas del año."
              />
            ) : (
              <div className="-mx-1 overflow-x-auto">
                <table className="w-full min-w-[860px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-line text-[9.5px] font-bold uppercase tracking-wide text-muted">
                      <th className="px-2 py-2">Estudiante</th>
                      <th className="px-2 py-2">Concepto</th>
                      <th className="px-2 py-2">N.º</th>
                      <th className="px-2 py-2">Vence</th>
                      <th className="px-2 py-2 text-right">Monto</th>
                      <th className="px-2 py-2">Estado</th>
                      <th className="px-2 py-2">Medio</th>
                      <th className="px-2 py-2 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderedInvoices.map((invoice) => {
                      const student = db.students.find(
                        (item) => item.id === invoice.studentId,
                      );
                      const section = student ? getSection(db, student.sectionId) : null;
                      const meta = STATUS_META[invoice.status];
                      return (
                        <tr key={invoice.id} className="border-b border-line/70 last:border-0">
                          <td className="px-2 py-2.5">
                            <p className="text-[11px] font-semibold text-navy">
                              {student?.fullName ?? 'Estudiante'}
                            </p>
                            <p className="text-[9.5px] text-muted">{section?.name}</p>
                          </td>
                          <td className="px-2 py-2.5">
                            <p className="text-[11px] text-ink">{invoice.concept}</p>
                            <p className="text-[9.5px] text-muted">{invoice.period}</p>
                          </td>
                          <td className="px-2 py-2.5 text-[10px] text-muted">{invoice.number}</td>
                          <td className="px-2 py-2.5 text-[10px] text-muted">
                            {formatDate(invoice.dueDate)}
                          </td>
                          <td className="px-2 py-2.5 text-right text-[11px] font-semibold text-navy">
                            {formatMoney(invoice.amount)}
                          </td>
                          <td className="px-2 py-2.5">
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                            {invoice.receipt && invoice.status !== 'pagado' && (
                              <p className="mt-1 max-w-[120px] truncate text-[9px] text-blue">
                                {invoice.receipt}
                              </p>
                            )}
                          </td>
                          <td className="px-2 py-2.5">
                            {invoice.status === 'pagado' ? (
                              invoice.paymentMethod ? (
                                <Badge tone="blue">
                                  {paymentMethodLabel(invoice.paymentMethod)}
                                </Badge>
                              ) : (
                                <span className="text-[10px] text-muted">No registrado</span>
                              )
                            ) : (
                              <span className="text-[10px] text-muted">—</span>
                            )}
                          </td>
                          <td className="px-2 py-2.5 text-right">
                            {invoice.status !== 'pagado' ? (
                              <Button
                                size="sm"
                                variant={invoice.status === 'vencido' ? 'primary' : 'secondary'}
                                onClick={() => {
                                  setPayRow(invoice);
                                  setPayMethod('efectivo');
                                }}
                              >
                                Registrar pago
                              </Button>
                            ) : (
                              <span className="text-[10px] text-muted">
                                {invoice.paidAt ? formatDate(invoice.paidAt) : 'Pagado'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {tab === 'morosidad' && (
          <>
            {overdue.rows.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="Sin cuotas vencidas"
                description="Todas las familias están al día con sus pagos."
              />
            ) : (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-danger-soft/50 px-3 py-2.5">
                  <p className="text-[11px] font-semibold text-danger">
                    {formatMoney(overdue.amount)} vencidos en {overdue.rows.length} estudiantes
                  </p>
                  <Button size="sm" variant="gold" onClick={remindAll}>
                    <BellRing className="h-3.5 w-3.5" /> Enviar recordatorios
                  </Button>
                </div>
                <ul className="divide-y divide-line">
                  {overdue.rows.map(({ student, amount, count }) => {
                    const section = getSection(db, student.sectionId);
                    const guardians = student.guardianIds
                      .map((guardianId) => getGuardian(db, guardianId))
                      .filter((guardian): guardian is NonNullable<typeof guardian> => guardian !== null);
                    return (
                      <li
                        key={student.id}
                        className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-navy">{student.fullName}</p>
                          <p className="mt-0.5 text-[10.5px] text-muted">
                            {section?.name} · {count} cuota(s) vencida(s)
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-muted">
                            {guardians.length > 0
                              ? guardians
                                  .map((guardian) => `${guardian.name} · ${guardian.phone}`)
                                  .join(' / ')
                              : 'Sin apoderado registrado'}
                          </p>
                        </div>
                        <p className="shrink-0 font-display text-base font-bold text-danger">
                          {formatMoney(amount)}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </>
        )}

        {tab === 'conceptos' && (
          <div className="mt-1">
            <div className="grid gap-3 sm:grid-cols-2">
              {db.schoolYear.paymentConcepts.map((concept) => (
                <div
                  key={concept.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream/30 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-navy">{concept.name}</p>
                    <p className="mt-0.5 text-[10px] text-muted">
                      Nivel: {concept.level} · vigente {db.schoolYear.year}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-base font-bold text-navy">
                      {formatMoney(concept.amount)}
                    </p>
                    <Badge tone="blue">Activo</Badge>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-muted">
              Los conceptos y montos se definen por nivel al inicio del año escolar. Las pensiones
              se generan mensualmente y pueden regularizarse desde esta bandeja.
            </p>
          </div>
        )}
      </Card>

      <Modal
        open={payRow !== null}
        onClose={() => setPayRow(null)}
        title="Registrar pago"
        description={
          payRow
            ? `${payRow.concept} · ${payRow.period} · N.º ${payRow.number}`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayRow(null)}>
              Cancelar
            </Button>
            <Button onClick={confirmPayment}>
              <CheckCircle2 className="h-4 w-4" /> Confirmar pago
            </Button>
          </>
        }
      >
        {payRow && (
          <div className="space-y-4">
            <div className="rounded-xl bg-navy p-4 text-white">
              <p className="text-[10px] font-bold uppercase tracking-wide text-gold">
                Monto a cobrar
              </p>
              <p className="mt-1 font-display text-2xl font-bold">
                {formatMoney(payRow.amount)}
              </p>
              <p className="mt-1 text-[10.5px] text-white/60">
                {db.students.find((item) => item.id === payRow.studentId)?.fullName ??
                  'Estudiante'}{' '}
                · {payRow.period}
              </p>
            </div>
            <Field label="Medio de pago" htmlFor="admin-pay-method">
              <select
                id="admin-pay-method"
                value={payMethod}
                onChange={(event) => setPayMethod(event.target.value as PaymentMethod)}
                className={selectStyles}
              >
                {PAYMENT_METHOD_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            <p className="text-[10px] leading-relaxed text-muted">
              El medio elegido aparecerá en la columna Medio de la cuota y en el reporte CSV.
            </p>
          </div>
        )}
      </Modal>

      <p className="mt-3 text-[10px] text-muted">
        Fecha de consulta: {formatDate('2026-11-29')}. Montos en soles (PEN). Las operaciones de
        pago son simuladas para la demostración.
      </p>
    </div>
  );
}
