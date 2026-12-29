# src/pages

- Pro Solutions has an English URL `/en/pro-solutions` (same component with `englishPage`, own canonical, reciprocal hreflang in Helmet and in prerenderHeads) — like the blog, the URL decides what crawlers read; `?lang=en` on `/pro-solutions` stays for ad links.

- Google sign-in always returns to the public `/login?next=` page; choices made on the register page travel in sessionStorage (`mariable_google_signup`) and are applied there only to an account created minutes ago — Google sends no account type, and a protected return URL would loop.
