import { PrismaClient, SagaState } from "@prisma/client";

const prisma = new PrismaClient();

type OrderItem = { flavorId: string; quantity: number };
type StartOptions = {
  orderId: string;
  shopId: string;
  totalAmount: number;
  items: OrderItem[];
  idempotencyKey?: string;
};

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export async function startOrderSaga(opts: StartOptions) {
  const saga = await prisma.orderSaga.create({
    data: {
      orderId: opts.orderId,
      idempotencyKey: opts.idempotencyKey,
      state: SagaState.ReservingInventory,
      currentStep: 'reserve-inventory',
      payload: { shopId: opts.shopId, items: opts.items, totalAmount: opts.totalAmount },
    },
  });

  try {
    // Step 1: Reserve inventory
    await attempt(async () => reserveInventory(opts.shopId, opts.items), saga.id, 'reserve-inventory');

    // Step 2: Charge payment (stub)
    await attempt(async () => chargePayment(opts.totalAmount), saga.id, 'charge-payment');

    // Step 3: Confirm order in Sales (mark as Submitted)
    await attempt(async () => confirmOrder(opts.orderId), saga.id, 'confirm-order');

    // Step 4: Notify via Communications
    await attempt(async () => notifyCommunications(opts.orderId), saga.id, 'notify');

    await prisma.orderSaga.update({ where: { id: saga.id }, data: { state: SagaState.Completed, currentStep: 'done' } });
  } catch (err: any) {
    // Compensation
    await prisma.orderSaga.update({ where: { id: saga.id }, data: { state: SagaState.Compensating, lastError: String(err?.message || err) } });
    try {
      await releaseInventory(opts.shopId, opts.items);
    } catch {}
    await prisma.orderSaga.update({ where: { id: saga.id }, data: { state: SagaState.Failed } });
  }
}

async function attempt(fn: () => Promise<void>, sagaId: string, step: string, retries = 3, backoffMs = 300) {
  let lastErr: any;
  for (let i = 0; i < retries; i++) {
    try {
      await prisma.orderSaga.update({ where: { id: sagaId }, data: { currentStep: step, attempts: { increment: 1 } } });
      await fn();
      return;
    } catch (err) {
      lastErr = err;
      await prisma.orderSaga.update({ where: { id: sagaId }, data: { lastError: String(err?.message || err) } });
      await sleep(backoffMs * (i + 1));
    }
  }
  throw lastErr;
}

// External calls (minimal HTTP stubs)
async function reserveInventory(shopId: string, items: OrderItem[]) {
  const url = process.env.INVENTORY_SERVICE_URL || 'http://localhost:3003/api/v1/inventory';
  const res = await fetch(`${url}/reservations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ shopId, items, idempotencyKey: cryptoRandom() })
  });
  if (!res.ok) throw new Error(`reserveInventory failed: ${res.status}`);
}

async function releaseInventory(shopId: string, items: OrderItem[]) {
  const url = process.env.INVENTORY_SERVICE_URL || 'http://localhost:3003/api/v1/inventory';
  await fetch(`${url}/reservations/release`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ shopId, items })
  }).catch(() => undefined);
}

async function chargePayment(amount: number) {
  const url = process.env.SALES_SERVICE_URL || 'http://localhost:3004/api/v1/sales';
  const res = await fetch(`${url}/payments/charge`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount, idempotencyKey: cryptoRandom() })
  });
  if (!res.ok) throw new Error(`chargePayment failed: ${res.status}`);
}

async function confirmOrder(orderId: string) {
  await prisma.purchaseOrder.update({ where: { id: orderId }, data: { status: 'Submitted', updatedAt: new Date() } });
}

async function notifyCommunications(orderId: string) {
  const url = process.env.COMMUNICATIONS_SERVICE_URL || 'http://localhost:3005/api/v1/communications';
  const res = await fetch(`${url}/notifications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Order Confirmed', message: `Order ${orderId} confirmed`, severity: 'info' })
  });
  // best-effort; do not throw
  if (!res.ok) {
    // leave as non-fatal
  }
}

function cryptoRandom() {
  return `idem_${Math.random().toString(36).slice(2, 10)}`;
}


