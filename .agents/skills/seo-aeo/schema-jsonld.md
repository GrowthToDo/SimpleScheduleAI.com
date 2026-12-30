<!-- Split out of seo-aeo-simplescheduleai.md on 2026-08-10 for progressive disclosure.
     Content is VERBATIM from the original; the router skill says when to load this file.
     Mechanical rules restated here are ENFORCED by scripts/check-blog.mjs - the gate is
     the authority, this file explains the intent.
     Edited 2026-12-30 (two-offer model): 5.1 and 5.2 rewritten and 5.2b added; not
     verbatim. Codex also aligned logo, offer eligibility and FAQ examples with the launch sources. -->

# Structured data (JSON-LD schema patterns)

## PART 5 - STRUCTURED DATA (JSON-LD SCHEMA)

Blog and article schema is auto-injected (Article + BreadcrumbList + conditional FAQPage). Never hand-add or stack JSON-LD in posts. The examples explain the existing page-level schema; use actual source markup and the current registry when reviewing it. Do not add duplicate records.
Validate at: https://search.google.com/test/rich-results

### 5.1 Organization Schema (Global - every page)

Brand-level (2026-12-30): the description names the company and both offers, and
`makesOffer` points at each offer's own markup. One Organization only; no invented
ratings. Add a listing to `sameAs` only after that listing is fixed.

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://simplescheduleai.com/#organization",
  "name": "SimpleScheduleAI",
  "url": "https://simplescheduleai.com",
  "logo": "https://simplescheduleai.com/icon-512.png",
  "description": "AI-native nurse scheduling for Texas Critical Access Hospitals, sold two ways: a scheduling service our team runs, or software your own team runs.",
  "makesOffer": [
    {
      "@type": "Offer",
      "name": "SimpleScheduleAI AI-native nurse scheduling service",
      "itemOffered": { "@id": "https://simplescheduleai.com/pricing#service" },
      "url": "https://simplescheduleai.com/pricing"
    },
    {
      "@type": "Offer",
      "name": "SimpleScheduleAI AI-native nurse scheduling software",
      "itemOffered": { "@id": "https://simplescheduleai.com/product#software" },
      "url": "https://simplescheduleai.com/product"
    }
  ],
  "areaServed": { "@type": "Country", "name": "United States" },
  "foundingDate": "2024",
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer support",
    "email": "support@simplescheduleai.com"
  },
  "sameAs": ["https://www.linkedin.com/company/simplescheduleai", "https://www.crunchbase.com/organization/simplescheduleai", "https://www.g2.com/sellers/simple-schedule-ai"]
}
```

### 5.2 SoftwareApplication Schema (/product ONLY)

Since 2026-12-30 only /product carries a SoftwareApplication. No other page (not
/how-it-works, not the /nurse-scheduling-software buyer's guide) may carry one, or the
site shows two software records named SimpleScheduleAI at two prices. Two offers,
monthly and annual, never a price range. Prices and terms come from the facts dossier.

```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": "https://simplescheduleai.com/product#software",
  "name": "SimpleScheduleAI Nurse Scheduling Software",
  "provider": { "@id": "https://simplescheduleai.com/#organization" },
  "applicationCategory": "BusinessApplication",
  "applicationSubCategory": "Healthcare Scheduling Software",
  "operatingSystem": "Web",
  "url": "https://simplescheduleai.com/product",
  "description": "AI-native nurse scheduling software that a hospital's own team runs. 30-day free trial, counted from go-live. No card needed.",
  "audience": {
    "@type": "Audience",
    "audienceType": "Nurse Managers, Directors of Nursing, CAH Administrators"
  },
  "featureList": [
    "AI-generated nurse schedules",
    "23 automated rule checks: 14 safety, 9 fairness",
    "Ranked callout replacement shortlist",
    "Excel roster upload",
    "40-hour weekly FLSA overtime threshold tracking",
    "Change log of schedule changes"
  ],
  "offers": [
    {
      "@type": "Offer",
      "name": "Monthly plan",
      "price": "10",
      "priceCurrency": "USD",
      "description": "Every nurse on the active roster is a user, including per diem nurses; managers are free.",
      "priceSpecification": {
        "@type": "UnitPriceSpecification",
        "price": "10",
        "priceCurrency": "USD",
        "unitText": "per user per month"
      }
    },
    {
      "@type": "Offer",
      "name": "Annual plan",
      "price": "100",
      "priceCurrency": "USD",
      "description": "Every nurse on the active roster is a user, including per diem nurses; managers are free.",
      "priceSpecification": {
        "@type": "UnitPriceSpecification",
        "price": "100",
        "priceCurrency": "USD",
        "unitText": "per user per year"
      }
    }
  ]
}
```

### 5.2b Service Schema (/pricing)

The service keeps a Service record on /pricing (never a SoftwareApplication). Flat
price per hospital by roster size; never "per nurse". The Organization has `areaServed` United States. The Service records on `/`, `/how-it-works` and `/pricing` intentionally retain `State: Texas` because the built-in staffing rules are for Texas. Texas is the focus, not an eligibility limit; other states are welcome, but their staffing laws are not built in. Match the actual page markup; do not change it merely to match an example.

```json
{
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": "https://simplescheduleai.com/pricing#service",
  "name": "SimpleScheduleAI AI-Native Nurse Scheduling Service",
  "description": "AI-native nurse scheduling service focused on Texas Critical Access Hospitals. Other states are welcome. One monthly price per hospital: $1,000 up to 20 nurses, $1,500 for 21 to 40. 30-day free pilot, counted from the first schedule. No card, no contract.",
  "provider": { "@id": "https://simplescheduleai.com/#organization" },
  "serviceType": "Nurse Scheduling",
  "areaServed": { "@type": "State", "name": "Texas" },
  "offers": {
    "@type": "AggregateOffer",
    "priceCurrency": "USD",
    "lowPrice": "1000",
    "highPrice": "1500",
    "offerCount": "2",
    "description": "Flat monthly price per hospital, by roster size"
  }
}
```

### 5.3 WebSite Schema (Homepage only)

```json
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "SimpleScheduleAI",
  "url": "https://simplescheduleai.com"
}
```

### 5.4 FAQPage Schema (FAQ sections on product/home pages)

Match each answer to the actual visible FAQ on that page. The example below is service-only; do not copy it to /product. For software use the approved registry callout wording and the hospital's own manager-operated workflow. Service and software free starts must never be mixed. Use the facts dossier and live markup; no manual blog schema.

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "How does SimpleScheduleAI handle last-minute nurse callouts?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "For the service, log the callout with us. Our scheduling team checks a ranked list of up to three eligible replacements and sends it within one hour in business hours or three hours after hours. The hospital manager chooses and contacts the nurse; we update and return the schedule after confirmation."
      }
    }
  ]
}
```

### 5.5 BlogPosting Schema (Every blog post)

```json
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "Post title",
  "description": "Post excerpt",
  "url": "https://simplescheduleai.com/blog/post-slug",
  "datePublished": "2026-03-01T00:00:00Z",
  "dateModified": "2026-03-15T00:00:00Z",
  "author": {
    "@type": "Person",
    "name": "Author Name",
    "jobTitle": "Co-founder, SimpleScheduleAI"
  },
  "publisher": {
    "@type": "Organization",
    "name": "SimpleScheduleAI",
    "logo": { "@type": "ImageObject", "url": "https://simplescheduleai.com/icon-512.png" }
  },
  "mainEntityOfPage": { "@type": "WebPage", "@id": "https://simplescheduleai.com/blog/post-slug" },
  "image": "https://simplescheduleai.com/images/blog/post-image.png",
  "keywords": ["nurse scheduling", "critical access hospital", "CAH staffing"]
}
```

**CRITICAL**: Use the real date of a substantive verified edit for `dateModified`; never change dates solely for freshness.

### 5.6 BreadcrumbList Schema (All inner pages)

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://simplescheduleai.com" },
    { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://simplescheduleai.com/blog" },
    { "@type": "ListItem", "position": 3, "name": "Post Title", "item": "https://simplescheduleai.com/blog/post-slug" }
  ]
}
```

### 5.7 HowTo Schema (DO NOT IMPLEMENT - reference only)

Google removed HowTo rich results in 2023. Never add HowTo schema. Kept here for reference only.

```json
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to Set Up Automated Nurse Scheduling for a Critical Access Hospital",
  "description": "Step-by-step guide to implementing AI-assisted nurse scheduling at a 25-bed CAH.",
  "totalTime": "PT1W",
  "step": [
    {
      "@type": "HowToStep",
      "position": 1,
      "name": "Upload nurse roster",
      "text": "Export roster to Excel and upload to SimpleScheduleAI."
    },
    {
      "@type": "HowToStep",
      "position": 2,
      "name": "Configure shift rules",
      "text": "Set shift structure, Texas overtime rules, and facility constraints."
    },
    {
      "@type": "HowToStep",
      "position": 3,
      "name": "Review three AI-generated drafts",
      "text": "Choose from balanced, fairness-optimized, or cost-optimized schedule."
    },
    {
      "@type": "HowToStep",
      "position": 4,
      "name": "Publish and distribute",
      "text": "Approve and publish; audit trail logged automatically."
    }
  ]
}
```

---
