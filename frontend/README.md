# Houseziffy – Frontend

Next.js app (pages, admin panel, Firebase login). It talks to the Houseziffy backend over HTTP.

## Run locally
```bash
npm install
cp .env.example .env.local     # set NEXT_PUBLIC_API_URL to your backend
npm run dev                    # http://localhost:3000
```

## Environment variables
| Name | Purpose |
|------|---------|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend, e.g. `https://houseziffy-api.onrender.com` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (image/video upload) |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Cloudinary unsigned upload preset |

## Deploy (Vercel)
1. Push this folder to its own GitHub repo.
2. Import the repo in Vercel (framework: Next.js).
3. Add the three env vars above, then deploy.
4. Copy the Vercel URL and set it as `FRONTEND_URL` in the backend (CORS).
