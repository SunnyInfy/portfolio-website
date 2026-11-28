# Free hosting for the portfolio (Next.js 14.2) — research

**Researched:** 2026-11-28 · **Method:** official pricing, limits and docs pages only (fetched 2026-11-28). Claims I could not confirm from a primary source are marked **(unverified)**.

**Project facts (given, not re-checked):** Next.js 14.2.35 App Router, React 18. There are no API routes, route handlers, server actions or middleware. The Formspree form posts from the client. `robots.ts` and `sitemap.ts` are metadata routes. three.js and R3F load on the client. `@vercel/analytics` and `@vercel/speed-insights` are mounted in `src/app/layout.tsx`. Env vars: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_FORMSPREE_ID`. The site can be built as a fully static export.

---

## 1. Bottom line

- **Best free pick for this project: Vercel Hobby.** It needs no config changes, supports Next.js fully, and keeps `@vercel/analytics` and Speed Insights working. Free limits: 100 GB data transfer and 1M CDN requests per month, 200 projects, 50 domains per project. **Hobby is only for "personal or non-commercial use"**, and Vercel can remove Hobby deployments at its discretion. A personal portfolio fits; a site selling services may not.
- **Best for many sites or subdomains on one free account: Cloudflare Pages, with this site as a static export.** You get 100 projects, 100 custom domains per project and 500 builds a month. Static-asset requests are free and unlimited. A subdomain only needs a CNAME. An apex domain needs Cloudflare nameservers. For wildcard routing, use a Workers wildcard route on a Cloudflare zone. GitHub Pages (one site per public repo) and Surge ("unlimited projects and domains", no bandwidth billing) are good no-card options for extra static demos.
- **Heroku has no free tier now.** The cheapest option is Eco at $5/month for a 1,000-hour shared pool, and Eco dynos sleep after 30 minutes idle. Basic costs $7/month. GitHub Student Pack holders get $13/month in credits for 24 months, but a card is required.
- **Avoid for this site:**
  - **Container hosts:** Render free web service, Railway Free, Fly.io and Koyeb. They sleep or cold-start, and their free allowances are tiny. A static site gains nothing from a server.
  - **Netlify Free:** 300 credits a month, shared across all projects. When they run out, every project is paused.
  - **Firebase App Hosting and AWS Amplify:** both need billing set up, and Amplify's free allowance ends when the AWS Free plan ends.
- **Cloudflare + OpenNext (server-side Next.js) is not an option on Next 14.** OpenNext's Cloudflare adapter has dropped Next.js 14. On Cloudflare, use static export unless you upgrade Next.

---

## 2. Comparison table

| Platform | Free tier? | Next.js support | Free limits (key) | # sites free | Custom domains / free subdomain / wildcard | Commercial use | Sleeps? | Card required? |
|---|---|---|---|---|---|---|---|---|
| **Heroku** | **No.** Eco $5/mo; Basic $7/mo. Students: $13/mo credit for 24 mo | Full (Node app, `next start`) | Eco: 1,000 dyno-hrs/mo pooled across the account | Multiple apps share the Eco pool | Custom domain + free SSL + ACM on Eco/Basic; wildcard (unverified); `herokuapp.com` (unverified) | Allowed (paid plan) | **Eco sleeps after 30 min idle** | **Yes** (paid; student offer also needs a card) |
| **Vercel Hobby** | Yes ($0) | **Native**: SSR, ISR, middleware, functions | 100 GB data transfer, 1M CDN req, 1M function invocations, 4 CPU-hrs; 100 deploys/day; 45-min builds; 1 concurrent build | **200 projects** | **50 domains/project**; `*.vercel.app`; **wildcard OK** (needs Vercel NS or `_acme-challenge` delegation); auto HTTPS | **Personal/non-commercial only** | No (serverless; static on CDN) | Not stated (unverified) |
| **Netlify Free** | Yes. Credit plan since 2025-09-04: **300 credits/mo, hard cap** | Full via OpenNext adapter (Next ≥13.5) | Credits: 15 per prod deploy, 20 per GB bandwidth, 2 per 10k requests, 10 per GB-hr compute. **All projects paused when credits run out** | **500 projects** (all draw from one credit pool) | Custom domains + free SSL; ≤50 aliases/site recommended; `*.netlify.app`; wildcard **certificate** auto with Netlify DNS (wildcard routing unverified) | No restriction found (unverified) | No | Not stated (unverified) |
| **Cloudflare Pages** | Yes | **Static export** (official guide). Pages Functions exist but OpenNext targets Workers | 500 builds/mo, 1 concurrent, 20-min build timeout, 20k files, 25 MiB/file. No bandwidth cap listed; static-asset requests free and unlimited (Workers pricing) | **100 projects** | **100 custom domains/project**; `*.pages.dev`; apex needs CF nameservers, subdomain via CNAME; wildcard on Pages not documented (unverified) | No restriction found (unverified) | No | Not stated (unverified) |
| **Cloudflare Workers (Free)** | Yes | Static assets; OpenNext (**Next 15/16 only, not 14**) or vinext (beta) | 100k dynamic req/day, 10 ms CPU/req; **static-asset requests free and unlimited**; 20k asset files/version | **100 Workers** | 100 custom domains/zone; 1,000 routes/zone; **wildcard routes** on CF zone; `*.workers.dev` | No restriction found (unverified) | No (isolates) | Not stated (unverified) |
| **GitHub Pages** | Yes (public repos on GitHub Free) | **Static only** (export + `basePath` for project sites) | 1 GB site; **soft** 100 GB/mo bandwidth; soft 10 builds/hr (not for custom Actions workflows); 10-min deploy timeout | 1 user/org site + **1 per repo** | Apex, `www` and custom subdomain per site; `*.github.io`; **wildcard DNS strongly discouraged**; Enforce HTTPS | **Not for online business, e-commerce or SaaS** | No | No |
| **Render** | Yes (Hobby workspace $0 + compute) | Static site (export), or Node web service on Free instance | **5 GB bandwidth/mo** (then $0.15/GB); 500 build mins; Free web service: 750 instance-hrs | **25 services** | **2 custom domains included** (then $0.25/mo each); **wildcard ✓**; auto TLS | Free instances "not for production" | **Free web service spins down after 15 min; ~1 min cold start**. Static: no | Not for static (unverified); overages need a payment method |
| **Railway** | Yes: **Free $1/mo**, plus a 30-day $5 Trial | Container (generic Node) | $1 of usage/mo (≈20 GB egress *or* 0.05 vCPU *or* 100 MB RAM) | **1 project, 3 services** | **0 custom domains on Free** (Trial: 1; Hobby $5: 2); `*.up.railway.app` | Not stated | **Sleeps after 5–10 min** without outbound traffic | **No** |
| **Fly.io** | Yes: Free plan. $1 one-time (7 days) without card; **$5/mo usage with card** | Container (generic) | Up to 3 Machines; first 10 single-host certs free; wildcard cert $1/mo; egress $0.02/GB (NA/EU) | ~3 apps (`--ha=false`) | Custom domains via certs; `*.fly.dev` (unverified) | Not stated | Optional auto-stop | **Effectively yes** for the ongoing $5 |
| **Firebase Hosting (Spark)** | Yes; "no payment method needed" | **Static only** on Spark | 10 GB storage; **360 MB/day transfer** (~10.8 GB/mo) | "Multiple sites per project" (count unverified) | Custom domain & SSL; `web.app` (unverified) | No restriction found (unverified) | No | **No** |
| **Firebase App Hosting** | **Requires Blaze (billing)**; then 10 GiB/mo egress no-cost | Full SSR (via Cloud Run) | Cloud Run: 2M req, 180k vCPU-s; Cloud Build 2,500 min | Per backend (unverified) | (unverified) | Paid plan | Cloud Run min-instances 0 → cold starts | **Yes** (billing account) |
| **AWS Amplify Hosting** | Only within the AWS Free Tier (**see conflict below**) | Full SSR for **Next 12–15** (no streaming, no on-demand ISR, no edge middleware) | 1,000 build min, 5 GB stored, **15 GB out**, 500k SSR req, 100 GB-hrs per month | "Multiple sites per project" | Free public SSL certs; `amplifyapp.com` (unverified) | Allowed | SSR is Lambda-style (cold starts unverified) | Unverified (AWS signup) |
| **Koyeb** | **Ambiguous.** Docs: 1 Free Instance/org; pricing page lists only Pro $29/mo and up | Container (generic) | Free Instance: 512 MB, 0.1 vCPU, 1 region (FRA/WAS) | 1 free instance | Pricing page: 100 domains (Pro) but FAQ: "ten custom domain for free"; wildcard ✓ (plan unclear) | Docs say Free Instance "not for production" | **Scales to zero after 1 h idle** | Unverified |
| **Surge** | Yes ($0) | **Static only** (CLI upload of `out/`) | No bandwidth billing; 450 MB / 10,100 files per project; publish rate limits (30/domain, 60/account per window) | **"Unlimited projects and domains"** | Custom domains + auto certificates; `*.surge.sh`; wildcard (unverified) | (unverified) | No | No |

Amplify conflict: the Amplify pricing page says the free allowances are "Free for 12 months" with the AWS Free Tier. The current AWS Free Tier page says new accounts get up to $200 in credits over **6 months**, after which the Free-plan account **closes** unless you upgrade.

---

## 3. Per-platform notes

### Heroku
- **No free tier is listed.** The cheapest dyno is **Eco: "$5 flat"** for a 1,000-hour pool shared by all Eco dynos on the account. Basic is **$7**. [hk-sizes]
- The Eco pool runs out → all Eco dynos sleep for the rest of the month, and you can't buy more hours. [hk-eco]
- **Eco web dynos sleep after 30 minutes without traffic** and wake "after a short delay". [hk-eco] [hk-dynos]
- Custom domains, free SSL and Automated Certificate Management are available on Eco and Basic. [hk-dynos]
- **GitHub Student Developer Pack:** $13/month in platform credits for 24 months ($312 total). It covers dynos, Postgres and Key-Value but not third-party add-ons. You must be 18+, and **a credit or debit card is required**. Unused credit doesn't roll over. [hk-students]
- The legacy free-dyno article (`devcenter.heroku.com/articles/free-dyno-hours`) returned **HTTP 401**. "No free tier" is inferred from the current price tables, which list Eco as the cheapest option.
- Deploy: Git push, GitHub integration or CLI. [hk-students]

### Vercel Hobby
- **Price:** $0. "The first deploy does not need an account" (`vercel deploy --temporary`). [v-pricing]
- **Included per month:** 100 GB Fast Data Transfer, 1M CDN requests, 1M function invocations, 4 CPU-hrs, 360 GB-hrs provisioned memory, 5k image transformations, 50k Web Analytics events. Speed Insights: 10k events per rolling 30 days. [v-hobby] [v-pricing]
- **Over the limit:** you generally wait 30 days. You **can't buy extra usage** on Hobby. [v-hobby] [v-pricing]
- **Account limits:** 200 projects, 100 deployments/day, 45-minute builds, 1 concurrent build, 50 domains per project. You can't connect Git repos owned by a Git **organization** on Hobby. [v-limits]
- **Domains:** every deployment gets a `vercel.app` URL. Wildcard domains (`*.example.com`) work if you use Vercel nameservers or delegate `_acme-challenge`. HTTPS certificates are included. [v-domain] [v-pricing]
- **Terms §4:** "You shall only use the Services under a Hobby plan for your personal or non-commercial use." Vercel may disable or remove Hobby projects at its sole discretion. Hobby content may be used for AI model training. [v-terms]
- **Next.js:** native support. Hobby includes middleware, ISR (1M reads / 200k writes) and functions. [v-pricing]

### Netlify Free (credit-based)
- **Accounts created on or after 2025-09-04 are on credit plans.** Free gets **300 credits/month with a hard limit**, and you'll never be charged. [n-plans]
- **Credit costs:**
  - Production deploy: 15 credits
  - Bandwidth: 20 credits per GB
  - Web requests: 2 credits per 10k
  - Compute: 10 credits per GB-hour
  - Deploy previews, branch deploys, failed deploys and forms: free
  
  [n-credits]
- **When credits run out, *all* projects are paused** and show "Site not available". [n-credits]
- **Example month:** 10 production deploys (150 credits) + 5 GB bandwidth (100) + 250k requests (50) uses all 300 credits.
- **Limits:** 500 projects, 1 concurrent build. [n-plans]
- **Domains and HTTPS:** custom domains with SSL; Let's Encrypt certificates are issued automatically. With Netlify DNS you get an automatic wildcard certificate. Netlify recommends ≤50 domain aliases per site. [n-https] [n-alias]
- **Next.js:** full support through the OpenNext adapter (App Router, SSR, ISR, middleware via edge functions). Supports Next ≥13.5. [n-next]

### Cloudflare Pages / Workers
- **Pages Free:**
  - 500 builds/month, 1 build at a time, 20-minute build timeout
  - **100 custom domains per project**, **100 projects per account**
  - 20,000 files per site, 25 MiB per file
  
  [cf-pages-limits]
- **Domains:** an apex domain must be a Cloudflare zone (nameservers moved to Cloudflare). A subdomain only needs a CNAME to `<site>.pages.dev`. [cf-pages-domains]
- **Static Next.js on Pages:** use the "Next.js (Static HTML Export)" preset. Build command `npx next build`, output folder `out`. [cf-pages-next]
- **Workers Free:**
  - 100k requests/day and 10 ms CPU per request for dynamic code
  - **"Requests to static assets are free and unlimited"**
  - 100 Workers per account
  - 100 custom domains per zone; 1,000 routes per zone. Cloudflare suggests a **wildcard route** if you need more than 100 custom domains in a zone.
  
  [cf-workers-pricing] [cf-workers-limits]
- **Next.js with a server:** Cloudflare now recommends **vinext** (beta) and keeps OpenNext for existing apps. [cf-workers-next] OpenNext Cloudflare supports "Next.js 16 and the latest minor of Next.js 15"; "**Next.js 14 is no longer supported**". [opennext-cf]
- **Conflict on Worker size:** OpenNext says 3 MiB (compressed) on Free, but Cloudflare's limits page says 64 MiB uncompressed on Free. [opennext-cf] [cf-workers-limits]

### GitHub Pages
- **Availability:** on GitHub Free the repo must be **public**. Pages is static only — no server-side languages. [gh-create]
- **How many sites:** one user or org site (`<owner>.github.io`) per account, plus one project site per repo (`<owner>.github.io/<repo>`). [gh-what]
- **Limits:**
  - published site ≤1 GB
  - **soft** 100 GB/month bandwidth
  - soft 10 builds/hour (doesn't apply to custom Actions workflows)
  - deploys time out after 10 minutes
  
  [gh-limits]
- **Not allowed** as free hosting for an online business, e-commerce or SaaS. [gh-limits]
- **Custom domains:**
  - apex, `www` and custom subdomain are supported per site, with "Enforce HTTPS"
  - **wildcard DNS records are strongly discouraged** because of domain-takeover risk
  - a user site's custom domain also applies to project sites as a path (`www.example.com/<repo>`)
  
  [gh-custom] [gh-manage]
- **Publishing from a branch** runs Jekyll by default. Use a custom GitHub Actions workflow or add `.nojekyll`. [gh-create]

### Render
- **Hobby workspace:** $0 plus compute. Up to 25 services, **5 GB bandwidth/month** (then $0.15/GB), 500 build minutes, **2 custom domains included** (then $0.25/domain/month). Wildcard domains and automatic TLS are included. [r-pricing]
- **Static sites are free to deploy** but count against bandwidth and build minutes. [r-free]
- **Free web services:**
  - **spin down after 15 minutes** without traffic; spinning back up takes **about 1 minute**
  - 750 instance-hours/month, then suspended
  - if bandwidth runs out and there's no payment method, all Free services are suspended
  - "Do not use them for production applications"
  
  [r-free]
- **Card:** a $1 verification charge when you add one (refunded). [r-pricing]

### Railway
- **Free plan:** $0 with **$1 of usage/month**, no card. 1 project with up to 3 services. Services **sleep after 5–10 minutes** without outbound traffic. **0 custom domains**. [rw-free] [rw-pricing]
- **New accounts:** a 30-day Trial with $5 one-time credit and 1 custom domain. [rw-pricing]
- **Hobby:** $5/month, which includes $5 of usage and 2 custom domains. [rw-plans]

### Fly.io
- **Free plan:** without a card, a one-time **$1 credit that expires after 7 days**. **With a card: $5 of usage every month.** [fly-free]
- **Limits:** up to 3 Machines, volumes up to 5 GB, 1 member. [fly-free]
- **Going over $5:** you move to Pay As You Go and **the whole month is billed from the first cent**. [fly-free]
- **Certificates:** the first 10 single-hostname certificates are free; a wildcard certificate is $1/month. [fly-pricing]

### Firebase
- **Spark (no payment method needed):** Hosting includes 10 GB storage and **360 MB/day data transfer**, plus custom domain & SSL and multiple sites per project. [fb-pricing]
- **What 360 MB/day means here:** the three.js scenes make visits heavy, so this caps traffic at a few hundred full visits a day. This is an estimate, not a measured figure.
- **App Hosting (server-side Next.js) requires Blaze** (pay-as-you-go). Its no-cost allowance includes 10 GiB/month outgoing bandwidth plus Cloud Run and Cloud Build free tiers. [fb-apphosting]

### AWS Amplify Hosting
- **Free allowance (per month):** 1,000 build minutes, 5 GB storage, 15 GB data out, 500k SSR requests, 100 GB-hrs. [amp-pricing]
- **Conflict:** the Amplify page says "Free for 12 months", but the AWS Free Tier page now gives new accounts up to $200 in credits for **6 months**, after which the Free-plan account closes. [amp-pricing] [aws-free]
- **Next.js:** SSR supported for Next 12–15, including App Router, ISR, middleware and image optimization. Not supported: streaming, on-demand ISR, edge middleware. [amp-next]

### Koyeb
- **Free Instance (docs):** 1 per organization — 512 MB RAM, 0.1 vCPU, Frankfurt or Washington D.C. only. It **scales to zero after 1 hour** without traffic and is "not for production". [koyeb-inst]
- **Ambiguity:** the pricing page shows only Pro ($29/mo + compute), Scale and Enterprise. Its FAQ says "ten custom domain for free", but the feature table says "Custom domains 100". A banner says Koyeb is joining Mistral AI. [koyeb-pricing]
- It's unclear whether new accounts still get the Free Instance without a paid plan.

### Surge
- **Free ($0):** "Unlimited projects and domains". Custom domains get certificates "issued and renewed automatically". **No bandwidth billing or overage charges.** [surge]
- **Limits:** 450 MB and 10,100 files per project, plus publish rate limits (30 per domain, 60 per account per window). [surge]
- **Pro ($30/month)** adds password protection and redirects/rewrites. [surge]
- Static only; you deploy from the CLI.

### Deno Deploy
- Not researched. It's not a natural fit for a Next 14 static export, given Cloudflare, GitHub Pages and Surge are available.

---

## 4. Fit for this project

### Option A — Vercel Hobby (recommended if the site stays personal/non-commercial)
- **Config:** no changes. Keep the current `next.config.mjs` (bundle analyzer and `images.formats` are fine).
- **Env vars:** set in the Vercel project settings:
  - `NEXT_PUBLIC_SITE_URL=https://<your-domain>` — used by `layout.tsx` metadataBase, `robots.ts`, `sitemap.ts` and `jsonLd.ts`
  - `NEXT_PUBLIC_FORMSPREE_ID=<id>`
- **Analytics:** keep `<Analytics/>` and `<SpeedInsights/>`. Turn on Web Analytics in the dashboard. Vercel adds the `/_vercel/insights/*` and `/_vercel/speed-insights/*` routes on deploy. [v-analytics] [v-si]
- **Git:** the repo must be under a personal Git account, not an org, on Hobby. [v-limits]

### Option B — Static export (Cloudflare Pages, GitHub Pages, Surge, Firebase Hosting, Render static, Netlify)
- **`next.config.mjs` changes:**
  ```js
  const nextConfig = {
    output: "export",
    trailingSlash: true,          // emits /story/index.html — safest for plain static hosts
    images: { unoptimized: true }, // default next/image loader unsupported in export (not used today; defensive)
  };
  ```
- **Unsupported with `output: 'export'`:** rewrites, redirects, headers, middleware, ISR, cookies, request-reading route handlers, and the default image loader. **None are used today.** The build writes to `out/`. [next-export]
- **Vercel analytics:** remove `<Analytics/>` and `<SpeedInsights/>` from `src/app/layout.tsx`, or gate them behind an env flag. *Inferred:* their scripts load from routes that only Vercel adds at deploy time, so on another host they would 404. Swap in a host-neutral tool if you want analytics (e.g. Cloudflare Web Analytics; not researched here).
- **Env vars:** set both `NEXT_PUBLIC_*` vars in the host's **build** environment. *(Next.js inlines `NEXT_PUBLIC_*` values at build time; standard behaviour, not re-fetched in this session.)*
- **Per-host specifics:**
  - **Cloudflare Pages:** preset "Next.js (Static HTML Export)", build `npx next build`, output `out`. [cf-pages-next] Subdomain = CNAME; apex = move nameservers to Cloudflare. [cf-pages-domains]
  - **GitHub Pages, project site (`<user>.github.io/<repo>`):** add `basePath: "/<repo>"` and set `NEXT_PUBLIC_SITE_URL` to include the path.
    - Check raw `<a href="/...">` links, such as the rooted `/#about` hrefs in `nav.ts`, and hard-coded `/projects/...` asset paths. These may not get `basePath` automatically *(Next.js behaviour, unverified here)*.
    - Using a user site (`<user>.github.io` repo) or a custom domain removes the need for `basePath`.
    - Deploy with a custom GitHub Actions workflow. That skips Jekyll, which would otherwise ignore `_next/`, and the 10 builds/hour cap. [gh-create] [gh-limits]
    - The repo must be public on GitHub Free. [gh-create]
  - **Surge:** `npx surge out <name>.surge.sh` or a custom domain. The current site is well under 450 MB / 10,100 files *(unverified count)*.
  - **Firebase Hosting:** `firebase deploy` with `public: "out"`. Watch the 360 MB/day cap. [fb-pricing]

### Option C — Server-side Next.js off Vercel (not needed for this site)
- **Netlify:** zero-config OpenNext adapter, but it spends credits. [n-next]
- **Amplify:** Next 12–15 SSR, but needs an AWS account. [amp-next]
- **Cloudflare:** requires upgrading to Next 15/16 for OpenNext. [opennext-cf]
- **Render, Railway, Fly.io, Heroku:** `next start` in a Node container, with cold starts or a paid plan.

### Hosting many demos and subdomains (one account)
- **Cloudflare (recommended):**
  - Put the domain on Cloudflare (free zone; *the free-zone plan details were not fetched*).
  - One Pages project per site: up to 100 projects, each with up to 100 custom domains.
  - For `*.example.com` catch-all routing, use a Worker with static assets and a wildcard route.
- **Alternatives:**
  - **Vercel Hobby:** 200 projects, wildcard allowed, but non-commercial and 100 GB transfer shared across everything.
  - **GitHub Pages:** 1 site per public repo, a separate subdomain per repo via CNAME; avoid wildcard DNS.
  - **Surge:** unlimited projects and domains.

---

## 5. Sources (all accessed 2026-11-28)

- [hk-sizes] https://devcenter.heroku.com/articles/dyno-types (redirects to dyno-sizes)
- [hk-eco] https://devcenter.heroku.com/articles/eco-dyno-hours
- [hk-dynos] https://www.heroku.com/dynos/
- [hk-students] https://www.heroku.com/github-students
- Heroku pricing (dyno prices rendered as images, not extractable): https://www.heroku.com/pricing
- Heroku free dyno hours (**HTTP 401**, not readable): https://devcenter.heroku.com/articles/free-dyno-hours
- [v-pricing] https://vercel.com/pricing
- [v-limits] https://vercel.com/docs/limits
- [v-hobby] https://vercel.com/docs/plans/hobby
- [v-domain] https://vercel.com/docs/domains/working-with-domains/add-a-domain
- [v-terms] https://vercel.com/legal/terms (last updated 2026-10-19)
- [v-analytics] https://vercel.com/docs/analytics/quickstart
- [v-si] https://vercel.com/docs/speed-insights/quickstart
- Vercel fair use (non-commercial sections rendered empty): https://vercel.com/docs/limits/fair-use-guidelines
- [n-plans] https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/
- [n-credits] https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/
- Netlify pricing: https://www.netlify.com/pricing/
- [n-next] https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/
- [n-https] https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/
- [n-alias] https://docs.netlify.com/manage/domains/configure-domains/add-a-domain-alias/
- [cf-pages-limits] https://developers.cloudflare.com/pages/platform/limits/
- [cf-pages-domains] https://developers.cloudflare.com/pages/configuration/custom-domains/
- [cf-pages-next] https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/
- [cf-workers-pricing] https://developers.cloudflare.com/workers/platform/pricing/
- [cf-workers-limits] https://developers.cloudflare.com/workers/platform/limits/
- [cf-workers-next] https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/
- [opennext-cf] https://opennext.js.org/cloudflare
- [gh-limits] https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- [gh-what] https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- [gh-create] https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- [gh-custom] https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages
- [gh-manage] https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site
- [r-pricing] https://render.com/pricing
- [r-free] https://render.com/docs/free
- [rw-pricing] https://railway.com/pricing
- [rw-free] https://docs.railway.com/reference/pricing/free-trial
- [rw-plans] https://docs.railway.com/reference/pricing/plans
- [fly-pricing] https://docs.fly.io/about/pricing
- [fly-free] https://docs.fly.io/about/free-trial
- [fb-pricing] https://firebase.google.com/pricing
- [fb-apphosting] https://firebase.google.com/docs/app-hosting/costs
- [amp-pricing] https://aws.amazon.com/amplify/pricing/
- [amp-next] https://docs.aws.amazon.com/amplify/latest/userguide/ssr-amplify-support.html
- [aws-free] https://aws.amazon.com/free/
- [koyeb-pricing] https://www.koyeb.com/pricing
- [koyeb-inst] https://www.koyeb.com/docs/reference/instances
- [surge] https://surge.sh/pricing
- [next-export] https://nextjs.org/docs/14/app/building-your-application/deploying/static-exports
