# CITECH Learning Hub — Public Website

The public website for CITECH Learning Hub: course catalogue, workshop and mock exam
bookings, online payments, sign-up/sign-in and the learner dashboard.
Next.js (App Router) + Tailwind CSS v4, in the CITECH blue & white theme.

## Getting started

```bash
cp .env.example .env.local   # then fill in the values
npm install
npm run dev                  # http://localhost:3000
```

The site needs the **CITECH LMS backend** running (see `citech-lms-backend`).

## How it fits together

Everything that belongs to the LMS goes through the LMS backend's API; this site
never connects to a database directly.

- **Courses** are read live from `GET /public/courses`. Free courses link to the
  LMS's own join page (the backend supplies the link).
- **Course registration and payment** are handled by the backend
  (`/public/course-registrations`): it prices the course (offer price while one
  runs), starts the Commercial Bank checkout, verifies the payment, creates or
  links the student's LMS account, enrols them and sends the emails.
- **Mock exams and workshops** are read and booked through the same backend.
  Browser code calls this site's `/api/lms/public/...` pass-through, so the
  backend address stays server-only.
- **Website accounts** (email/password and Google sign-in) and preview-video
  views are stored by the backend and reached through its `/website/users`
  routes with `WEBSITE_API_KEY`. Sessions are JWTs (`AUTH_SECRET`).

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `LMS_BACKEND_URL` | yes | The CITECH LMS backend API, including `/api` (https; `http://localhost` allowed for development) |
| `WEBSITE_API_KEY` | yes | Shared secret; must equal `WEBSITE_API_KEY` on the backend |
| `AUTH_SECRET` | yes | Auth.js session secret |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | for Google sign-in | Google OAuth app |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | for welcome emails | Sign-up welcome emails |
| `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_LMS_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_ADDRESS` | no | Branding and contact details shown on the site (see `src/lib/site.ts`) |
| `MPGS_CURRENCY` | no | Currency online payment is taken in (default `LKR`) |

## Content to replace before going live

- `src/data/staff.ts` and `src/data/testimonials.ts` hold **sample** educators
  and testimonials.
- `src/data/courses.ts` → `courseContent` is where preview videos and brochures
  are attached to LMS courses (empty to start). Brochure PDFs go in `public/brochures/`.
- `src/components/SessionGallery.tsx` shows illustrated slides; set `image` on a
  slide to use a real class photo.
- Contact details and address: `NEXT_PUBLIC_*` variables above.

## Theme

Colour tokens live in `src/app/globals.css`: `brand-*` (CITECH blue),
`accent-*` (sky blue) and `ink-*` (navy text). Decorative education symbols
drifting behind banners come from `src/components/EducationBackdrop.tsx`.
