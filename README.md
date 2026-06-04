# CampusRent

CampusRent is now structured as a Vercel-ready static app backed by Supabase Auth, Postgres, Row Level Security, and Storage.

## Project layout

- `index.html` - browser app shell
- `assets/css/styles.css` - responsive UI styling
- `assets/js/app.js` - Supabase auth, listings, bookings, owner dashboard, image uploads
- `api/env.js` - Vercel serverless route that exposes public Supabase config at runtime
- `supabase/schema.sql` - tables, policies, trigger, and `property-images` bucket setup
- `assets/js/config.local.example.js` - local-only config template

## Supabase setup

1. Create a Supabase project.
2. Open the SQL editor and run `supabase/schema.sql`.
3. In Authentication settings, configure email confirmation according to your launch preference.
4. Confirm the `property-images` storage bucket exists and is public.

## Local setup

Create `assets/js/config.local.js` from the example:

```js
window.CAMPUSRENT_CONFIG = {
  supabaseUrl: "https://YOUR_PROJECT_ID.supabase.co",
  supabaseAnonKey: "YOUR_SUPABASE_ANON_KEY"
};
```

Then open `index.html` in a browser, or serve the folder with any static server.

## Vercel setup

Add these environment variables in Vercel:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

Then deploy the project root. `vercel.json` rewrites frontend routes to `index.html` and keeps `/api/env` available for runtime configuration.

## App features

- Public listing browse with search, rent filter, and map markers
- Tenant booking requests
- Landlord registration and sign in
- Landlord property creation, editing, deletion
- Supabase Storage image uploads
- Row Level Security for owner-managed property changes
