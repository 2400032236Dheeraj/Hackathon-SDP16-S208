Simple Express backend for development

Quick start:

1. Copy `.env.example` to `.env` and adjust if you want (optional).
2. Install dependencies:

```powershell
cd server_simple
npm install
```

3. Run in dev mode (nodemon):

```powershell
npm run dev
```

4. Health check:

```
GET http://localhost:5001/api/health
```

Available endpoints (minimal):
- POST `/api/auth/register` {name,email,password,role}
- POST `/api/auth/login` {email,password}
- GET `/api/professional/services`
- POST `/api/professional/services` (Authorization: Bearer <token>)
- GET `/api/admin/users` (admin only)

Data persistence: stored in `data.json` in the `server_simple` folder.
