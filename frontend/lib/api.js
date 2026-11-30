export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || " http://192.168.0.104:3001";

const dateOnly = (value) => {
  if (!value) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

export function normalizeCustomer(customer) {
  const startDate = dateOnly(customer.startDate);
  return {
    id: customer._id || customer.id,
    name: customer.fullName || customer.name || "",
    phone: customer.phone || "",
    email: customer.email || "",
    startDate,
    durationMonths: customer.durationMonths || 0,
    expiryDate: dateOnly(customer.expiresAt || customer.expiryDate),
    createdAt: dateOnly(customer.createdAt) || startDate,
    renewals: Array.isArray(customer.renewals) ? customer.renewals : [],
  };
}

export async function apiRequest(path, { token, body, ...options } = {}) {
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let requestBody = body;
  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    requestBody = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    body: requestBody,
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    const error = new Error(payload.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return payload;
}
