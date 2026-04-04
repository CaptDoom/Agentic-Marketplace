# SwadeshCart Workflows

## Customer Journey

### 1. Discovery

- Entry points: home page, `/products`, `/curator`
- Core action: browse catalog or ask Desi Curator for intent-based recommendations
- Supporting signals: provenance, Made in India badges, editorial positioning

### 2. Product Evaluation

- Entry point: `/products/[slug]`
- Core action: inspect price, trust notes, media, provenance timeline, and related products
- Conversion trigger: add to cart or buy now

### 3. Authentication

- Entry point: `/auth`
- Core action: request OTP, verify OTP, persist shopper identity
- Outcome: unlock rewards, profile state, and checkout continuity

### 4. Checkout

- Entry point: `/checkout`
- Core action: add shipping address, generate order, hand off to Razorpay-ready flow
- Outcome: order reference issued and cart reset

### 5. Rewards

- Entry points: `/profile`, `/rewards`
- Core action: inspect unlocked states, milestone achievements, and next reward target
- Outcome: keep discovery and repeat orders tied to state collection

## Operator Journey

### 1. Seller Intake

- Entry point: `/studio`
- Core action: inspect seller status, review notes, product count, and submission timing
- Decision: approve or reject seller, leaving operational notes

### 2. Catalog Curation

- Entry points: `/products`, `/curator`
- Core action: validate search coverage, feature filters, and recommendation quality
- Decision: refine merchandising, discovery prompts, and storytelling

### 3. Growth Review

- Daily questions:
  - Which collection or state is drawing the strongest intent?
  - Which prompt types produce the best Curator recommendations?
  - Which products need stronger provenance or trust framing?

## Release Checklist

- Verify `/`, `/products`, `/products/[slug]`, `/curator`, `/auth`, `/checkout`, `/profile`, `/rewards`, and `/studio`
- Confirm backend `pytest` passes
- Confirm frontend `npm run lint`, `npm run test`, and `npm run build` pass
- Confirm fallback mock data still produces usable screens when APIs are unavailable
