"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { Avatar, EmptyState, FilterPills, PageHeader, SearchBox, StatusBadge } from "@/components/ui";
import { useStore } from "@/lib/store";
import { fmtShort, getStatus } from "@/lib/dates";
import { matchesQuery } from "@/lib/helpers";
import CustomerDetailsModal from "@/components/CustomerDetailsModal";

export default function CustomersPage() {
  const { customers, customersLoading, customersError, refreshCustomers } = useStore();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const search = new URLSearchParams(window.location.search).get("q");
    if (search) setQ(search);
  }, []);

  const all = useMemo(
    () =>
      customers.map((customer) => ({
        ...customer,
        status: customer.expiryDate
          ? getStatus(customer)
          : { key: "active", label: "No expiry date" },
      })),
    [customers],
  );
  const counts = {
    all: all.length,
    active: all.filter((customer) => customer.status.key === "active").length,
    expiring: all.filter((customer) => customer.status.key === "expiring").length,
    expired: all.filter((customer) => customer.status.key === "expired").length,
  };
  const rows = all.filter(
    (customer) =>
      (filter === "all" || customer.status.key === filter) &&
      matchesQuery(customer, q),
  );

  return (
    <>
      <PageHeader title="Customers" subtitle={`${all.length} customers`}>
        <SearchBox value={q} onChange={setQ} />
        <Link href="/customers/new" className="btn-primary">
          <Plus size={15} /> Add Customer
        </Link>
      </PageHeader>

      <FilterPills
        value={filter}
        onChange={setFilter}
        options={[
          { key: "all", label: "All", count: counts.all },
          { key: "active", label: "Active", count: counts.active },
          { key: "expiring", label: "Expiring soon", count: counts.expiring },
          { key: "expired", label: "Expired", count: counts.expired },
        ]}
      />

      {customersError && (
        <div className="card mb-4 flex items-center justify-between gap-3 p-4 text-sm text-red-600">
          <span>{customersError}</span>
          <button className="btn-outline btn-sm" onClick={refreshCustomers}>
            Retry
          </button>
        </div>
      )}

      {customersLoading ? (
        <div className="card py-12 text-center text-sm text-ink-500">Loading customers…</div>
      ) : all.length === 0 && !customersError ? (
        <EmptyState
          tone="brand"
          icon={<Users size={22} />}
          title="No customers yet"
          text="No customer records were returned by the backend."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-0 sm:min-w-[720px]">
              <thead className="bg-slate-50">
                <tr>
                  <th className="th px-2 sm:px-4">Customer</th>
                  <th className="th hidden sm:table-cell">Phone</th>
                  <th className="th hidden sm:table-cell">Start date</th>
                  <th className="th hidden sm:table-cell">Duration</th>
                  <th className="th hidden sm:table-cell">Expires</th>
                  <th className="th px-2 sm:px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50/60">
                    <td className="td px-2 sm:px-4">
                      <button type="button" onClick={() => setSelectedCustomer(customer)} className="flex items-center gap-2.5 text-left">
                        <Avatar name={customer.name || "Customer"} />
                        <span>
                          <span className="block text-[13px] font-medium text-ink-900 hover:text-brand-600">
                            {customer.name || "Unnamed customer"}
                          </span>
                          <span className="block text-[11px] text-ink-500">
                            {customer.email || "—"}
                          </span>
                        </span>
                      </button>
                    </td>
                    <td className="td hidden sm:table-cell">{customer.phone || "—"}</td>
                    <td className="td hidden sm:table-cell">{customer.startDate ? fmtShort(customer.startDate) : "—"}</td>
                    <td className="td hidden sm:table-cell">
                      {customer.durationMonths ? `${customer.durationMonths} mo` : "—"}
                    </td>
                    <td className="td hidden sm:table-cell">{customer.expiryDate ? fmtShort(customer.expiryDate) : "—"}</td>
                    <td className="td px-2 sm:px-4">
                      <StatusBadge status={customer.status} />
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && !customersLoading && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-[13px] text-ink-500">
                      No customers match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <CustomerDetailsModal customer={selectedCustomer} onClose={() => setSelectedCustomer(null)} />
    </>
  );
}
