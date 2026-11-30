"use client";

import { useState } from "react";
import { Check, Copy, Mail, MessageCircle, Pencil, Phone, RefreshCw, Trash2 } from "lucide-react";
import Modal from "@/components/Modal";
import ReminderModal from "@/components/ReminderModal";
import RenewModal from "@/components/RenewModal";
import DeleteModal from "@/components/DeleteModal";
import { Avatar } from "@/components/ui";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/Toast";
import { daysBetween, fmtFull, fmtShort, getStatus, todayISO } from "@/lib/dates";
import { monthsLabel } from "@/lib/helpers";

export default function CustomerDetailsModal({ customer, onClose }) {
  const { updateCustomer, deleteCustomer } = useStore();
  const toast = useToast();
  const [action, setAction] = useState(null);
  const [edit, setEdit] = useState({ name: "", phone: "", email: "" });
  const [saving, setSaving] = useState(false);

  if (!customer) return null;

  const status = customer.expiryDate
    ? getStatus(customer)
    : { key: "active", days: null, label: "No expiry date" };
  const total = customer.startDate && customer.expiryDate
    ? Math.max(1, daysBetween(customer.startDate, customer.expiryDate))
    : 1;
  const pct = customer.startDate && customer.expiryDate
    ? Math.min(100, Math.max(0, Math.round((daysBetween(customer.startDate, todayISO()) / total) * 100)))
    : 0;
  const tone = status.key === "expired"
    ? { big: "text-red-600", bar: "bg-red-500", chip: "bg-red-100 text-red-600", dot: "bg-red-500", text: "Expired" }
    : status.key === "expiring"
    ? { big: "text-amber-600", bar: "bg-amber-500", chip: "bg-amber-100 text-amber-700", dot: "bg-amber-500", text: `Expiring · ${status.label}` }
    : { big: "text-emerald-600", bar: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500", text: "Active" };
  const bigText = !customer.expiryDate
    ? "No expiry date"
    : status.key === "expired"
    ? `Expired ${status.label}`
    : status.days === 0
    ? "Expires today"
    : `${status.days} day${status.days === 1 ? "" : "s"} left`;

  const openEdit = () => {
    setEdit({ name: customer.name, phone: customer.phone, email: customer.email || "" });
    setAction("edit");
  };
  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied`);
    } catch {
      toast.error("Could not copy");
    }
  };
  const saveEdit = async (event) => {
    event.preventDefault();
    if (!edit.name.trim() || !edit.phone.trim()) {
      toast.error("Could not save customer", "Name and phone are required.");
      return;
    }
    setSaving(true);
    try {
      await updateCustomer(customer.id, { name: edit.name.trim(), phone: edit.phone.trim(), email: edit.email.trim() });
      toast.success("Customer updated");
      setAction(null);
    } catch (error) {
      toast.error("Could not save customer", error.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };
  const confirmDelete = async () => {
    try {
      await deleteCustomer(customer.id);
      toast.success("Customer deleted", customer.name);
      setAction(null);
      onClose();
    } catch (error) {
      toast.error("Could not delete customer", error.message || "Please try again.");
    }
  };
  const history = [...(customer.renewals || [])].reverse();

  return (
    <>
      <Modal
        open
        onClose={onClose}
        icon={<Avatar name={customer.name} size="lg" />}
        iconClass="!bg-transparent !p-0"
        title={
          <span className="flex flex-wrap items-center gap-2">
            <span>{customer.name}</span>
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] ${tone.chip}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} /> {tone.text}
            </span>
          </span>
        }
        subtitle={`Customer since ${customer.createdAt ? fmtFull(customer.createdAt) : "—"}`}
        headerActions={
          <>
            <button className="btn-outline btn-sm" onClick={openEdit}><Pencil size={13} /> Edit</button>
            <button className="btn-soft btn-sm" onClick={() => setAction("reminder")}><MessageCircle size={13} /> Send Reminder</button>
            <button className="btn-primary btn-sm" onClick={() => setAction("renew")}><RefreshCw size={13} /> Renew Subscription</button>
          </>
        }
        width="max-w-5xl"
      >
        <div className="mb-4 flex flex-wrap gap-2 sm:hidden">
          <button className="btn-outline btn-sm" onClick={openEdit}><Pencil size={13} /> Edit</button>
          <button className="btn-soft btn-sm" onClick={() => setAction("reminder")}><MessageCircle size={13} /> Send Reminder</button>
          <button className="btn-primary btn-sm" onClick={() => setAction("renew")}><RefreshCw size={13} /> Renew</button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-semibold text-ink-900">Subscription</h3>
              <p className="mb-4 text-[11px] text-ink-500">Current plan details</p>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <p className={`text-4xl font-bold ${tone.big}`}>{bigText}</p>
                <p className="text-xs text-ink-500">Expires {customer.expiryDate ? fmtFull(customer.expiryDate) : "—"}</p>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full ${tone.bar}`} style={{ width: `${pct}%` }} />
              </div>
              <div className="mb-4 mt-1.5 flex justify-between text-[11px] text-ink-500">
                <span>{customer.startDate ? fmtShort(customer.startDate) : "—"}</span>
                <span>{customer.expiryDate ? fmtShort(customer.expiryDate) : "—"}</span>
              </div>
              <dl className="divide-y divide-slate-100 border-t border-slate-100 text-[13px]">
                {[
                  ["Start date", customer.startDate ? fmtFull(customer.startDate) : "—"],
                  ["Duration", monthsLabel(customer.durationMonths)],
                  ["Expiration date", customer.expiryDate ? fmtFull(customer.expiryDate) : "—"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between py-3">
                    <dt className="text-ink-500">{label}</dt>
                    <dd className="font-semibold text-ink-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-semibold text-ink-900">Renewal history</h3>
              <p className="mb-3 text-[11px] text-ink-500">Every time this subscription was renewed</p>
              {history.length === 0 ? (
                <p className="border-t border-slate-100 py-4 text-xs text-ink-500">No renewal history.</p>
              ) : (
                <ul className="divide-y divide-slate-100 border-t border-slate-100">
                  {history.map((item, index) => (
                    <li key={index} className="flex items-center gap-3 py-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"><Check size={14} /></span>
                      <div>
                        <p className="text-[13px] font-medium text-ink-900">
                          {item.type === "first" ? `First subscription · ${item.months} months` : `Renewed for ${item.months} months`}
                        </p>
                        <p className="text-[11px] text-ink-500">{fmtFull(item.from)} → {fmtFull(item.to)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 p-5">
              <h3 className="mb-3 text-sm font-semibold text-ink-900">Contact</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-ink-700"><Phone size={15} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-ink-500">Phone</p>
                    <p className="text-[13px] font-medium text-ink-900">{customer.phone || "—"}</p>
                  </div>
                  {customer.phone && <button onClick={() => copy(customer.phone, "Phone")} className="text-ink-400 hover:text-brand-600" aria-label="Copy phone"><Copy size={14} /></button>}
                </div>
                {customer.email && (
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-ink-700"><Mail size={15} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-ink-500">Email</p>
                      <p className="truncate text-[13px] font-medium text-ink-900">{customer.email}</p>
                    </div>
                    <button onClick={() => copy(customer.email, "Email")} className="text-ink-400 hover:text-brand-600" aria-label="Copy email"><Copy size={14} /></button>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-5">
              <h3 className="text-sm font-semibold text-ink-900">Delete customer</h3>
              <p className="mb-3 mt-1 text-[11px] text-ink-500">Removes this customer and their subscription records. This cannot be undone.</p>
              <button className="btn-outline" onClick={() => setAction("delete")}><Trash2 size={14} /> Delete customer</button>
            </div>
          </div>
        </div>
      </Modal>

      {action === "edit" && (
        <Modal open onClose={() => setAction(null)} icon={<Pencil size={18} />} title="Edit customer" subtitle={customer.name}>
          <form onSubmit={saveEdit}>
            <div className="mb-3"><label className="label">Full name</label><input className="input" value={edit.name} onChange={(event) => setEdit({ ...edit, name: event.target.value })} /></div>
            <div className="mb-3"><label className="label">Phone number</label><input className="input" value={edit.phone} onChange={(event) => setEdit({ ...edit, phone: event.target.value })} /></div>
            <div className="mb-5"><label className="label">Email</label><input className="input" value={edit.email} onChange={(event) => setEdit({ ...edit, email: event.target.value })} /></div>
            <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setAction(null)}>Cancel</button><button type="submit" disabled={saving} className="btn-primary"><Check size={14} /> {saving ? "Saving…" : "Save changes"}</button></div>
          </form>
        </Modal>
      )}
      {action === "reminder" && <ReminderModal customer={customer} onClose={() => setAction(null)} />}
      {action === "renew" && <RenewModal customer={customer} onClose={() => setAction(null)} />}
      {action === "delete" && <DeleteModal customer={customer} onClose={() => setAction(null)} onConfirm={confirmDelete} />}
    </>
  );
}
