# SalonBook Web App

This is the Next.js application for SalonBook. Full setup, environment and
deployment documentation lives in the repository root:

- [`../README.md`](../README.md)

Quick start:

```bash
npm install
# create .env.local from .env.example and fill in the values
npm run dev
```

The Express API must be running separately at `NEXT_PUBLIC_API_URL`
(`http://localhost:5000` by default).
