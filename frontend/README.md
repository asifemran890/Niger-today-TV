# Nigertoday TV — Subscription Manager

Next.js 14 (App Router, JavaScript) + Tailwind CSS. Tracks customer TV subscriptions, expiry dates and renewal reminders.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

The customer list uses the backend API at `http://192.168.0.113:3001` by
default. Set `NEXT_PUBLIC_API_URL` to override the backend URL.

Log in with an email-verified admin account from the backend.

## Screens

Login · Dashboard · Customers (filters, search) · Add Customer · Customer Details (renewal history) · Expiring Soon · Expired · Settings, plus Renew, Send Reminder, Delete and Change Password modals, success/error toasts and empty states.

## Notes

- Customer records are loaded from the backend API and require an admin JWT. Add, edit, renew, and delete actions are persisted through the API.
- Set `PORT=3001` and `FRONTEND_URL=http://192.168.0.113:3000` in `backend/.env`. Set `NEXT_PUBLIC_API_URL` in the frontend environment if the backend URL differs.
- "Expiring soon" means within 10 days (`EXPIRING_WINDOW_DAYS` in `lib/dates.js`).
- Renewing extends from the current expiry (or from today if already expired).
- Branding: `components/Logo.js` is a placeholder. Put your real logo at `public/logo.png` and swap the component body for an `<img>`. For the login panel photo, add `public/brand-bg.jpg`.
