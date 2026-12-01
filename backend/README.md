# Backend

This is a Backend Initial Setup using Monolithic MVC Architecture. It is designed for scalable and secure applications, providing authentication, real-time communication, and secure API endpoints to support both web and mobile platforms.

## 📌 Features

- ✅ User authentication with **JWT & Passport.js**
- ✅ Real-time communication using **Socket.io**
- ✅ Secure API with **Express.js** and **MongoDB**
- ✅ Payment processing via **Stripe**
- ✅ Input validation with **Joi**
- ✅ Security middleware: **Helmet, CORS, Express-Rate-Limit, xss-clean, express-mongo-sanitize**
- ✅ API documentation with **Swagger**
- ✅ File uploads with **Multer**
- ✅ Logging with **Winston** and **Morgan**
- ✅ Email services with **Nodemailer**
- ✅ Geolocation support using **geoip-country**
- ✅ Data compression with **compression**
- ✅ Status monitoring with **express-status-monitor**

---

## 🛠 Technologies Used

| Technology                                                              | Purpose                 |
| ----------------------------------------------------------------------- | ----------------------- |
| **Node.js**                                                             | Backend runtime         |
| **Express.js**                                                          | Web framework           |
| **MongoDB & Mongoose**                                                  | Database & ODM          |
| **Socket.io**                                                           | Real-time communication |
| **JWT & Passport.js**                                                   | Authentication          |
| **Stripe API**                                                          | Payments                |
| **Swagger**                                                             | API documentation       |
| **Helmet, CORS, Express-Rate-Limit, xss-clean, express-mongo-sanitize** | Security                |
| **Multer**                                                              | File uploads            |
| **Nodemailer**                                                          | Email services          |
| **GeoIP-Country**                                                       | Geolocation             |
| **Compression**                                                         | Data compression        |
| **Express-Status-Monitor**                                              | Monitoring              |

---

## 📥 Installation

### 1️⃣ Clone the repository

```sh
git clone https://gitlab.com/shadat-hossain/initial-backend-setup-template-mvp-architecture
cd initial-backend-setup-template-mvp-architecture
```

### 2️⃣ Install dependencies

```sh
npm install
```

### 3️⃣ Setup environment variables

Create a `.env` file and configure the required environment variables:

```ini
PORT=3000
NODE_ENV=development
MONGODB_URL=your_mongodb_uri
JWT_SECRET=your_jwt_secret
STRIPE_SECRET=your_stripe_secret
EMAIL_SERVICE=your_email_service
EMAIL_USER=your_email
EMAIL_PASSWORD=your_email_password
```

### Deploying the backend to Vercel

Set `NODE_ENV=production`, `MONGODB_URL`, `JWT_SECRET`, and `FRONTEND_URL` in
the Vercel project's Environment Variables for the Production environment, then
redeploy. `MONGODB_URL` must be a MongoDB connection URI with the database name
included. In MongoDB Atlas, ensure the database user credentials are valid and
the deployment can reach the cluster through its Network Access rules. For
Vercel deployments without a fixed outbound IP, configure Atlas access for
Vercel's outbound network as appropriate for your security requirements.

The daily Vercel Cron job sends customer renewal reminders at 10:00 AM
Bangladesh time: 3 and 1 day before expiry, and once the day after expiry.
Set `CRON_SECRET` in Vercel Production Environment Variables to protect the
cron endpoint. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`,
`SMTP_PASSWORD`, and `EMAIL_FROM` as well, then redeploy.

### 4️⃣ Run the server

```sh
npm run dev
```

The backend listens on port `3001` by default so it can run alongside the
frontend on port `3000`. Set `PORT` to override the backend port and
`FRONTEND_URL` to the frontend origin (defaults to
`http://192.168.0.113:3000`) in `backend/.env`.

---

## 🚀 API Endpoints

The API documentation is available through **Swagger**. You can access it at:

```
http://your-ip:3000
```

### 🔑 Authentication

| Method | Endpoint                       | Description         |
| ------ | ------------------------------ | ------------------- |
| POST   | `/api/v1/auth/register`        | Register a new user |
| POST   | `/api/v1/auth/login`           | Login user          |
| POST   | `/api/v1/auth/verify-email`    | Verify email        |
| POST   | `/api/v1/auth/forgot-password` | Forgot password     |
| POST   | `/api/v1/auth/reset-password`  | Reset password      |
| POST   | `/api/v1/auth/change-password` | Change password     |
| POST   | `/api/v1/auth/logout`          | Logout user         |

### 👤 User Profile

| Method | Endpoint                    | Description         |
| ------ | --------------------------- | ------------------- |
| GET    | `/api/v1/users/self/in`     | Get user profile    |
| PATCH  | `/api/v1/users/self/update` | Update user profile |
| POST   | `/api/v1/auth/delete-me`    | Delete user account |

---

## 🛠 Available Scripts

| Script          | Description                                   |
| --------------- | --------------------------------------------- |
| `npm run dev`   | Runs the app in development mode with nodemon |
| `npm run build` | Builds the project using Webpack              |
| `npm run seed`  | Runs the database seeder                      |
| `npm test`      | Runs tests (not yet implemented)              |

---

## 📄 License

This project is licensed under the **ISC License**.

---

## 🤝 Contribution

Feel free to fork this repository and submit pull requests.

---

## 📧 Contact

**Authors**: [Md. Shadat Hossain](mailto:shadathossan3500@gmail.com) & Sahinur Islam

If you have any questions, feel free to reach out!

---

### 🌟 Star the repo if you like it! ⭐

