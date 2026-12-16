# SAFAL public frontend migration

React 18 + TypeScript + Vite. This is the first frontend-only migration of the SAFAL ASP.NET MVC views from `SAFAL-SourceOnly.zip`. It is an independent application, not an LMS backend implementation.

## Run

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open http://localhost:5175/. `npm run check:source` checks the source inventory. `npm run build` performs full TypeScript checks and Vite production build. `npm run preview` serves the build on port 4175. Use Node 22 (or Node >=20.19).

## Scope

- 30 public SAFAL Razor views, including the homepage, catalogue, 11 academic programme tracks, discipline page, course finder, knowledge hub, articles, institutional and legal pages, and the legacy `Conatct` spelling retained for compatibility.
- Five registration/login view previews (student, university, college, counsellor, student login). These are UI only; institutional forms may still have empty lookup lists and require further interaction migration.
- Shared header, footer, CTA, floating controls and brochure/enquiry dialogs. Generated markup uses React elements (`h` is a typed `createElement` wrapper) rather than `dangerouslySetInnerHTML`; original server scripts are intentionally not executed.
- Original CSS and inline styling. Active catalogue source contains **11 actual records**, despite its original hardcoded `Showing 24 courses` label. The local catalogue shows its actual filtered count, supports text search, stream filter, pagination, per-page and session-only wishlist. Course finder is a local keyword preview, not the old live recommendations API.
- Basic mobile menu, academic stream tabs, curriculum expand/collapse, programme registration links, brochure/enquiry modal, cross-site navigation and indicative registration fee preview (original catalogue prices and original 18% GST). The preview is not an authoritative quote.

## Known limitations / next actions

- Source-only archive excludes the media. `migration-inventory.json` lists 142 unresolved local references, currently mapped to original SAFAL-hosted URL candidates. They are **not downloaded or verified** and might fail or differ in case; obtain the original `WebApp/SAFAL/img`, `Images`, brochure/PDF and other asset folders, then replace remote paths with local assets. CSS/fonts/icons also reference public CDNs. For a production release, review and self-host assets as appropriate.
- No live registration, authentication, OTP, coupon, CAPTCHA, brochure delivery, payment, student dashboard, receipt, enquiry submission or LMS API is connected. Controls show a truthful frontend-only message. No real personal data should be entered. No legacy scripts or credentials were copied. The future API boundary is in `src/services/websiteApi.ts`; routes there are proposals only. Protected dashboard, receipt and legacy school/exam/lead views are intentionally excluded from this frontend phase.
- Existing Razor views have duplicated identifiers, invalid HTML and layout quirks. Curriculum accordion targets were normalized on mount. Additional browser, accessibility, mobile, SEO and visual parity testing is required. Not every legacy JavaScript interaction has been ported. No server-side rendering or per-route SEO metadata was implemented yet.
- Dependency installation failed in the working environment because npm registry DNS was unavailable. The source was syntax-transpiled with an installed TypeScript compiler and inventory checked, but full typecheck, Vite build and browser smoke tests were not run. Run those locally before deployment.
- Production SPA hosting must route `/safal/*`, `/Registration/*`, `/Student/*` and `/Login/*` to `index.html` while serving static assets normally. Preserve case-sensitive routes at the hosting layer; the React route matching itself is case-insensitive.

## Integration

Configure `VITE_IAIR_URL` to the IAiR frontend URL and update IAiR's `VITE_SAFAL_URL` to the SAFAL URL. Local defaults use ports 5174 and 5175 respectively. In production use `https://iair.org.in/` and `https://safal.iair.org.in/` (do not deploy a localhost `.env`). Each app has a separate build and output folder. The planned backend API module will be `lms-backend/src/website/` in the existing LMS repository. No backend changes are included here.


Local media update: all 142 unique legacy-host media references were mapped to supplied assets. 141 distinct referenced files are bundled; original public path casing is preserved. Unreferenced source media is not bundled. Backend and browser/build verification remain pending.
