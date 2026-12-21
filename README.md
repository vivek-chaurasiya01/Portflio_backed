# Portfolio Platform (Backend API)

RESTful backend API for the dynamic developer portfolio and admin panel, built with **Node.js**, **Express.js**, and **MongoDB** with JWT authentication, media uploads, and email notifications.

🔗 **Portfolio Frontend:** [vivek-chaurasiya01/portfolio](https://github.com/vivek-chaurasiya01/portfolio)  
🔗 **Admin Panel Repo:** [vivek-chaurasiya01/portfolio_admin-panel-](https://github.com/vivek-chaurasiya01/portfolio_admin-panel-)  
🔗 **Live Admin Panel:** [portfolio-admin-panel-ebon.vercel.app](https://portfolio-admin-panel-ebon.vercel.app/)

---

## 🛠️ Tech Stack
- **Runtime & Framework:** Node.js, Express.js v5
- **Database & ODM:** MongoDB, Mongoose v9
- **Authentication & Security:** JSON Web Token (`jsonwebtoken`), `bcryptjs`, `cors`
- **File Uploads & Email:** Multer, Nodemailer
- **Environment Management:** `dotenv`

---

## 📂 Project Structure
```text
Portflio_backed/
├── config/            # Database & application configuration
├── controllers/       # Route controllers & business logic
├── middleware/        # Auth & upload middleware
├── models/            # Mongoose schemas & models
├── routes/            # Express API route definitions
├── utils/             # Helpers & admin seed script (seedAdmin.js)
├── .env.example       # Environment variable template
├── package.json       # Dependencies & scripts
└── server.js          # Express server entry point
```

---

## 🚀 Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/vivek-chaurasiya01/Portflio_backed.git
   cd Portflio_backed
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your `MONGO_URI`, `JWT_SECRET`, and mail/server variables.

4. **Seed admin user (optional)**
   ```bash
   npm run seed:admin
   ```

5. **Run the server**
   ```bash
   # Development (watch mode)
   npm run dev

   # Production
   npm start
   ```

---

## 👤 Author
**Vivek Chaurasiya**
- GitHub: [@vivek-chaurasiya01](https://github.com/vivek-chaurasiya01)
- LinkedIn: [in/vivek-chaurasiya-dev](https://www.linkedin.com/in/vivek-chaurasiya-dev/)
