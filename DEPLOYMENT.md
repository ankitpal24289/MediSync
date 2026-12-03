# Deploying MediSync

**Frontend:** Vercel or Netlify. **Backend:** Render or Railway. **Database:** MongoDB Atlas.

## 1. Database (MongoDB Atlas)
1. Create a free M0 cluster and a database user.
2. Network Access: allow `0.0.0.0/0` (free hosts use changing IPs).
3. Copy the connection string and add the database name, e.g. `...mongodb.net/medisync`.

## 2. Backend (Render or Railway)
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Health check path (Render): `/api/health`

Environment variables:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | your Atlas connection string |
| `JWT_SECRET` | a long random string |
| `JWT_EXPIRE` | `30d` |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | your Razorpay **test** keys |
| `FRONTEND_URL` | exact frontend URL, no trailing slash (set after step 3) |

Do not set `PORT`; the host provides it.

## 3. Frontend (Vercel or Netlify)
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`

Environment variables (set before the first build, since Vite bakes them in):

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | backend URL, e.g. `https://medisync-api.onrender.com` |
| `VITE_SOCKET_URL` | the same backend URL |

`vercel.json` and `public/_redirects` already handle React Router refreshes.

## 4. Connect them
Copy the deployed frontend URL into the backend's `FRONTEND_URL`, then redeploy the backend. CORS and Socket.IO both only accept that exact origin.

## Local development
Leave `VITE_API_URL` and `VITE_SOCKET_URL` empty in `frontend/.env`; Vite's proxy handles the rest.

## Known limits
- Video calls use STUN only. Calls across different networks may need a TURN server.
- Demo accounts are seeded on every start and their passwords are public in the README. Use fake data only.
- Free Render services sleep when idle, so the first request and sockets can be slow.
