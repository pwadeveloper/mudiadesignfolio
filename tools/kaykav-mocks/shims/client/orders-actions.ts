// Stand-in for the admin order actions: same state shape and messages.
export type AdminOrderState = { error: string | null; success: string | null };
const flip = (id: string, status: string) => window.dispatchEvent(new CustomEvent('kk-order', { detail: { id, status } }));
export async function adminConfirmOrder(_prev: AdminOrderState, form: FormData): Promise<AdminOrderState> {
  await new Promise((r) => setTimeout(r, 700));
  const id = String(form.get('orderId'));
  flip(id, 'verified');
  return { error: null, success: `Payment confirmed. Access invite sent to ${String((window as any).__EMAILS__?.[id] ?? 'the student')}.` };
}
export async function adminRejectOrder(_prev: AdminOrderState, form: FormData): Promise<AdminOrderState> {
  await new Promise((r) => setTimeout(r, 500));
  const reason = String(form.get('reason') ?? '').trim();
  if (reason.length < 3) return { error: 'Give a short reason.', success: null };
  flip(String(form.get('orderId')), 'rejected');
  return { error: null, success: 'Order rejected.' };
}
