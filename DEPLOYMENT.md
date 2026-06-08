# NoteVault Google Deployment Guide

This guide deploys the static `index.html` frontend on Firebase Hosting and the Node.js API on Cloud Run.

## 1. Buy And Connect A Domain

Buy a domain from any registrar. A simple student-facing name is best, for example `notevault.in`, `notevaultcollege.in`, or your college-specific domain.

Recommended routing:

- `https://your-domain.com` -> Firebase Hosting frontend
- `https://api.your-domain.com` -> Cloud Run backend

## 2. Prepare Managed Services

Create production services:

- MongoDB Atlas database
- Redis, preferably Google Memorystore or Upstash Redis
- Cloudinary account for notes
- Email SMTP account
- Anthropic or OpenAI API key

Fill the backend environment values from `nodevault-backend/.env.example`.

## 3. Deploy Backend To Cloud Run

From `nodevault-backend`:

```bash
gcloud auth login
gcloud config set project YOUR_GOOGLE_PROJECT_ID
gcloud run deploy notevault-api --source . --region asia-south1 --allow-unauthenticated
```

Set environment variables in Cloud Run:

```bash
gcloud run services update notevault-api \
  --region asia-south1 \
  --set-env-vars NODE_ENV=production,CLIENT_URL=https://your-domain.com,AI_PROVIDER=anthropic
```

Add the remaining secrets with Google Secret Manager or the Cloud Run console.

## 4. Deploy Frontend To Firebase Hosting

From the workspace root:

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy --only hosting
```

When Firebase asks for the public directory, use `.`. The included `firebase.json` ignores `nodevault-backend`.

## 5. Connect Custom Domains

In Firebase Hosting, add `your-domain.com` and follow the DNS records Firebase gives you.

For the API, map `api.your-domain.com` to the Cloud Run service. Google recommends using an external Application Load Balancer or Firebase Hosting rewrite in front of Cloud Run. Cloud Run domain mapping also exists, but Google marks it as limited availability/preview in some regions.

## 6. Make The Live Tracker Original

The deployed live tracker becomes real when students open notes through the backend:

1. Student opens a note with `GET /api/notes/:id`.
2. Backend increments MongoDB note views.
3. Backend increments Redis sorted set `subject:views:live`.
4. Socket.IO emits `tracker:update` every 10 seconds.
5. The frontend should connect to your Cloud Run API URL and listen for `tracker:update`.

Use Redis only for live popularity and MongoDB for permanent totals.

## 7. Upload Documents Part By Part

Use the Subject Studio in `index.html` for local testing. In production, use this backend request:

```bash
curl -X POST https://api.your-domain.com/api/notes/upload \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -F "subjectCode=MA24101" \
  -F "folderName=Unit 1 Calculus" \
  -F "title=Limits Part 1" \
  -F "unit=1" \
  -F "partNumber=1" \
  -F "file=@/path/to/limits-part-1.pdf"
```

Upload the next document with the same `subjectCode` and `folderName`, but change `partNumber=2`, `title`, and `file`.

## 8. Help Students Find It On Google

After the domain is live:

1. Add the site in Google Search Console.
2. Verify domain ownership through DNS.
3. Create and submit a sitemap.
4. Keep `robots.txt` crawlable.
5. Ask Google to inspect the homepage URL after launch.

For a single-page app, also create public subject pages later if you want every subject to rank separately.
