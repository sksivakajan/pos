# ShopLK POS System

A complete Point of Sale system for Sri Lankan retail shops / supermarkets built with the MERN stack.

## Features

- Touch-friendly POS screen with barcode scanning
- Cash, Card, PayHere, Loyalty Points, Store Credit, and Split payments
- Shift management with Z-reports
- Stock management with low stock alerts
- Customer loyalty program with tiers
- Coupon system
- Admin dashboard with sales analytics
- WhatsApp alerts via Twilio
- Email receipts via Gmail SMTP
- Excel and PDF report exports

## Prerequisites

- Node.js v18+
- npm v9+
- MongoDB Atlas account
- Cloudinary account
- Gmail account (App Password enabled)
- PayHere sandbox account
- Twilio account with WhatsApp sandbox (optional)

## Setup Steps

### 1. Clone and install

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
# Fill in all values in server/.env

cp client/.env.example client/.env
```

### 3. Seed database

```bash
cd server && node seeder.js
```

### 4. Run development servers

Terminal 1:
```bash
cd server && npm run dev   # API on http://localhost:5001
```

Terminal 2:
```bash
cd client && npm run dev   # UI on http://localhost:5173
```

> **Note:** Port 5000 is often used by macOS AirPlay Receiver. This project uses **5001** for the API by default.

### 5. Open browser

http://localhost:5173

## Login Credentials

| Role     | Email           | Password     | Access   |
|----------|-----------------|--------------|----------|
| Admin    | admin@pos.lk      | Admin@123    | /admin   |
| Manager  | manager@pos.lk    | Manager@123  | /manager |
| Cashier  | cashier@pos.lk    | Cashier@123  | /pos     |

## PayHere Test Cards

- Visa: 4916210000000000
- MasterCard: 5307732125531191
- CVV: any 3 digits | Expiry: any future date
- Credentials must come from [sandbox.payhere.lk](https://sandbox.payhere.lk) → Integrations → **localhost** domain row
- Use the **Merchant Secret from that domain row** (each domain has its own secret)
- Set `SERVER_URL=http://localhost:5001` in server/.env
- For notify_url: use ngrok → `ngrok http 5001`

## Twilio WhatsApp Sandbox Setup

1. Go to Twilio Console → Messaging → Try it out → Send a WhatsApp message
2. From your phone, send `join <sandbox-keyword>` to **+1 415 523 8886** on WhatsApp
3. Update `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `OWNER_WHATSAPP` in server/.env
4. Set `OWNER_WHATSAPP=whatsapp:+94771234567` (your phone in international format)
5. Customer phones are auto-converted (`077...` → `+9477...`) when sending receipts
6. Set **Owner WhatsApp** in Admin → Settings (or `OWNER_WHATSAPP` in `.env`)
7. **Twilio sandbox:** Send `join <keyword>` to **+1 415 523 8886** from the **same phone** listed in Admin → Settings → Owner WhatsApp (must match exactly)
8. If messages fail with error 63015, the join phone and Owner WhatsApp phone are different — update Settings to the phone that sent `join`

## Keyboard Shortcuts (POS)

- F1: Focus search bar
- F2: Open barcode scanner
- F3: Hold sale
- F4: View held sales
- Escape: Close modals

## Production Deployment

- Backend: Railway.app or Render.com
- Frontend: Vercel
- Set `PAYHERE_SANDBOX=false`
- Set `NODE_ENV=production`
- Update `CLIENT_URL` and `VITE_API_URL`
