# Product roadmap and delivery playbook

Status: proposed long-term direction. A dependency-free web starter now provides
adult maintenance-energy estimates, general macro reference ranges, and labeled
future-feature placeholders. Goals, tracking, recipes, accounts, micronutrient
analysis, and iOS remain unimplemented.

## 1. Product vision and scope

Build a web-first nutrition planning platform, then add an iOS app using the
same backend and calculation engine. The differentiator is a trustworthy system
that explains its estimates, adapts to observed progress, and turns nutrition
targets into meals people want to eat.

Initial audience: adults seeking general fitness and weight-management support.
Clinical nutrition, pediatric guidance, pregnancy, and breastfeeding require
separate professional review and are outside the initial scope. Establish
eligibility and referral behavior before releasing weight-change recommendations.

TDEE estimates energy expenditure. It does not determine micronutrient
requirements or reveal what someone consumed. Nutrient reference targets,
planned intake, and logged intake must be separate concepts throughout the UI
and data model.

The core user loop is:

**Estimate -> plan -> log -> observe trend -> review -> adjust.**

## 2. User experience

### Anonymous calculator

Allow visitors to calculate without creating an account. Request:

- Age, height, weight, and preferred units.
- Physiological inputs required by the selected equation, explained sensitively
  and separately from gender identity.
- Typical daily movement, occupation, and exercise frequency.
- Optional body-fat percentage and its measurement method.
- Goal: maintain, lose weight, or gain weight.

Present a useful results dashboard rather than a single calorie number:

| Result | Presentation |
| --- | --- |
| Resting energy expenditure | Rounded estimate, equation, and explanation |
| Estimated TDEE | Maintenance estimate with visible assumptions and uncertainty |
| Daily calorie target | Target and practical range |
| Macronutrients | Protein, carbohydrate, and fat in grams and energy contribution |
| Goal trajectory | Approximate trend and arrival window |
| Limitations | Activity assumptions and circumstances affecting accuracy |

Offer Google login when visitors want to save results, track progress, or build
a meal plan. Keep public calculator pages useful and search-friendly.

### Saved profiles and goal planning

Store preferences and a history of plans rather than overwriting goals:

- Goal weight, maintain/lose/gain mode, and optional preferred target date.
- Comfortable, moderate, or ambitious pace.
- Dietary pattern, allergies, disliked ingredients, and preferred cuisines.
- Cooking time, budget band, meals per day, and household servings.
- Preferred workflow: calorie tracking, meal planning, or both.

Pace and target date must agree. If a requested date requires an unsuitable
intake, explain the conflict and suggest a longer timeline. Never silently
generate an extreme plan.

### Daily tracking

Support quick weight check-ins, food logging, saved meals, and recipe servings.
Show weekly summaries rather than encouraging reactions to daily fluctuations.
Distinguish planned meals from consumed meals and incomplete logs from zero
intake.

## 3. Suggested technology stack

These are proposed choices. Resolve versions and compatibility when scaffolding,
and document material changes to the direction here.

The first iteration intentionally uses plain HTML, CSS, browser JavaScript, and
a Node.js development server with no third-party dependencies. It requires no
paid services or external integrations. Calculations are separated from the UI
for a later migration to the proposed stack. Macro output is explicitly limited
to general adult reference ranges, not the personalized plans described below.

| Layer | Recommendation | Rationale |
| --- | --- | --- |
| Web | Next.js + TypeScript | Search-friendly public pages and server endpoints |
| Web UI | Tailwind CSS + shadcn/ui | Consistent, accessible application components |
| Web charts | Recharts initially | Responsive trends, targets, and nutrient comparisons |
| Forms | React Hook Form + Zod | Input validation and reusable schemas |
| Authentication | Supabase Auth | Google and Apple login across web and mobile |
| Database | Supabase PostgreSQL | Relational history, SQL reporting, row-level security |
| Backend | Next.js server endpoints initially | Avoid an unnecessary separate backend |
| Calculations | Shared, versioned TypeScript package | Consistent web, mobile, and server behavior |
| Data fetching | TanStack Query where useful | Caching and mutation handling, especially on mobile |
| Hosting | Vercel + Supabase | Straightforward initial deployment |
| Background work | Managed job runner when needed | Planning, retries, and scheduled reports |
| iOS | React Native + Expo + Expo Router | Shared domain logic and a future Android option |
| Mobile builds | Expo development builds and EAS | Native integrations beyond Expo Go |
| Ingredient nutrition | USDA FoodData Central | Authoritative foundation for food nutrient data |
| Recipe search | One licensed provider | Structured search, filters, and commercial terms |
| Web payments | Stripe after monetization validation | Web checkout and subscription management |
| iOS payments | StoreKit, optionally through RevenueCat | Native purchases and shared entitlements |
| Monitoring | Sentry with data scrubbing | Diagnose failures without exposing health fields |
| Tests | Vitest + Playwright | Calculation tests and essential user flows |

Do not begin with microservices, Kubernetes, a vector database, or a separate
Python backend. Add infrastructure only for concrete requirements.

SwiftUI is an alternative if the product becomes iOS-only and deeply focused on
Apple features. Expo is the initial recommendation because domain types,
validation, API contracts, and calculations can be shared. Native navigation,
charts, permissions, and interactions still need mobile-specific implementation.

## 4. Nutrition calculation engine

Have a registered dietitian or appropriately qualified nutrition professional
review calculation specifications, supported populations, and safety boundaries.
Do not ship generic numerical limits as though they suit every adult.

### TDEE estimation

Start with Mifflin-St Jeor as the default adult resting-energy equation. Its
output estimates resting energy expenditure; explain that many calculators
label this BMR even though the terms are not identical.

Apply an activity assumption to estimate TDEE. Make the assumption visible,
editable, and described in everyday terms rather than relying on vague labels.

Implementation requirements:

- Normalize calculations to kilograms, centimeters, and consistent nutrient units.
- Avoid unnecessary decimal places or implied precision.
- Do not count exercise twice through both an activity multiplier and added
  workout calories.
- Treat wearable expenditure estimates as supporting evidence, not ground truth.
- Preserve equation, inputs, assumptions, and engine version in saved results.
- Provide clear validation errors for invalid or unsupported inputs.

### Goal intensity and forecasting

| Pace | Intended behavior |
| --- | --- |
| Comfortable | Smaller adjustment, more flexibility, longer estimated timeline |
| Moderate | Balanced adjustment within professionally reviewed boundaries |
| Ambitious | Available only when eligibility and intake safeguards permit it |

Have a professional review the mapping from pace to deficits or surpluses.
Avoid universal weekly weight-change promises. Weight gain needs its own logic,
not simply a reversed loss calculation.

Initially label forecasts as approximate scenarios. Later, implement and
validate a dynamic energy-balance model accounting for changing expenditure as
weight changes. The static 3,500-calorie rule is not a precise long-term model.

Use the NIDDK Body Weight Planner as a scientific reference, not as an implied
endorsement or proof that this application's model is validated. Review model
implementation and reuse terms before adopting it.

### Macronutrients

Use a constrained calculation instead of arbitrary percentages:

1. Determine an appropriate calorie target.
2. Set protein using a professionally reviewed grams-per-kilogram approach.
3. Set a suitable fat target or range.
4. Allocate remaining energy to carbohydrates.
5. Verify feasibility and approximate energy consistency.

Support balanced, higher-protein, and lower-carbohydrate preferences within
reviewed boundaries. Presets must not override safeguards.

Explain that macro-derived energy and food-label energy can differ because of
rounding, fiber, sugar alcohols, and food-specific factors.

### Micronutrients

Use a separate, versioned Dietary Reference Intake layer with applicable age
and life-stage inputs. Distinguish:

| Reference | Meaning |
| --- | --- |
| RDA | Recommended Dietary Allowance |
| AI | Adequate Intake where an RDA is unavailable |
| UL | Tolerable Upper Intake Level where one exists |
| Daily Value | Food-label reference, not necessarily an individual's requirement |

Start with nutrients supported by sufficient food-data coverage, such as fiber,
sodium, calcium, iron, potassium, magnesium, and selected vitamins.

Show completeness and provenance. Missing nutrient values remain unknown, not
zero. Incomplete vitamin data cannot justify a deficiency label, and food logs
cannot diagnose clinical deficiencies.

Do not automatically recommend supplements from apparent shortfalls. Some upper
limits distinguish food and supplemental sources, so total-versus-threshold
comparisons require nutrient-specific interpretation.

## 5. Dashboard, charts, and statistics

Design a calm, evidence-oriented dashboard rather than decorative gauges.

| Visualization | Purpose | Safeguard |
| --- | --- | --- |
| Weight history | Observations plus a smoothed trend | Keep raw readings visible; explain smoothing |
| Goal projection | Expected trajectory and arrival window | Distinguish scenarios from validated statistical intervals |
| Calories | Logged intake against target band | Missing days are not zero-calorie days |
| Macros | Consumed grams against planned amounts | Avoid moralizing colors or perfect-day pressure |
| Micronutrients | Intake against applicable references | Show incomplete coverage and upper-limit context |
| Progress summary | Trend rate and change since baseline | State time window and observation count |
| Logging consistency | Days with sufficiently complete records | Do not equate logging with dietary adherence |

Summary cards can show maintenance estimates, weight trend, recent change rate,
protein intake on adequately logged days, and the last plan adjustment.

Every chart needs clear units and time ranges, accessible colors and non-color
cues, touch-friendly tooltips, a text summary or table alternative, and explicit
separation of observed, estimated, and projected values.

### Adaptive TDEE, after initial release

After several weeks of reasonably complete intake records and weight
observations, assess whether maintenance expenditure differs from the initial
formula. Adjust conservatively, accounting for missing logs, fluid changes,
and noisy observations.

Explain suggested changes and let users accept them. Do not react to a few
scale readings or show formal confidence percentages without a calibrated,
validated estimation method.

## 6. Recipe discovery and meal planning

Use licensed recipe search as the primary system, not unrestricted scraping.
Search-engine results alone do not provide reliable nutrients, reuse rights,
or allergy guarantees.

### Planning pipeline

**Preferences -> hard filters -> candidates -> nutrient normalization ->
ranking -> serving adjustment -> daily or weekly plan.**

Hard filters include dietary exclusions and known allergens. Soft preferences
include cuisine, cooking time, cost, variety, and ingredient reuse.

Rank recipes against the remaining meal or daily budget. Breakfast does not
need to match an entire day's macro ratio.

Optimize complete plans for energy and macro tolerances, nutrient coverage
over a sensible planning period, practical portions, variety, cooking time,
budget preferences, shared ingredients, and leftovers.

If no plan satisfies the constraints, explain the conflict and offer explicit
changes. Never silently relax an allergy exclusion. Ingredient metadata cannot
guarantee freedom from cross-contact; communicate that limitation.

### Provider evaluation

Use USDA FoodData Central for ingredient nutrients where appropriate. It is not
a complete recipe-search service. Its official API guide describes public-domain
data under CC0 and a default rate limit of 1,000 requests per hour per IP address;
recheck limits before implementation.

Compare Edamam and Spoonacular in a bounded proof of concept:

- Relevance for target cuisines and diets.
- Nutrient completeness, portion definitions, and serving accuracy.
- Ingredient exclusions and allergy metadata.
- Attribution, image rights, and source-link requirements.
- Rights to save plans, nutrient snapshots, cache results, and support offline use.
- Quotas and cost per completed plan.

Licensing is an architecture decision. Restrictions on persistent storage can
make a provider unsuitable for historical plans or offline mobile access.
API access does not automatically grant rights to copy instructions or images.

### Optional AI

AI may interpret preferences, explain tradeoffs, and summarize plans. Ground
suggestions in actual provider results.

Keep nutrition calculations, eligibility checks, and constraints deterministic.
Recalculate substitutions; do not treat generated allergy claims as verified.
Skip AI in the first release if it delays a reliable calculator and recipe search.

## 7. Architecture and data model

```text
Next.js website                  Expo iOS app
        \                           /
         Shared authentication and backend APIs
                         |
            Versioned calculation engine
                         |
              Supabase PostgreSQL
                         |
          Licensed food and recipe providers
                         |
          Background planning and report jobs
```

| Entity | Purpose |
| --- | --- |
| Profiles | Units, calculation inputs, and preferences |
| Goals and plan versions | Goal history, targets, effective dates |
| Calculation snapshots | Inputs, outputs, assumptions, engine version |
| Weight entries | Timestamped observations and source |
| Food-log entries | Amounts, servings, nutrients, provenance |
| Recipe references | Provider identifiers and permitted metadata |
| Meal plans and items | Planned recipes, servings, substitutions |
| Nutrient references | Versioned values and applicable groups |
| Consents and subscriptions | Permissions, account lifecycle, entitlements |

Enforce user ownership with database row-level security. Keep privileged keys
and provider credentials server-side.

Where licensing permits, preserve nutrient snapshots so historical logs do not
change when upstream data changes. Distinguish planned and consumed meals.

## 8. iOS, authentication, and privacy

Build a mobile-friendly website first. A PWA can validate repeat usage, but is
not a substitute for native HealthKit integration.

The first native release should focus on quick logging, saved plans,
synchronized preferences, optional reminders, secure session storage, and
limited offline logging with explicit synchronization rules.

Add HealthKit later with narrow permissions, initially considering weight
import. Deduplicate records, preserve source, and handle permission revocation.
Use appropriate development builds for native integrations rather than assuming
everything works in Expo Go.

Offer Google login on the web and plan for Sign in with Apple alongside Google
on iOS. Review current Apple requirements for third-party login, in-app account
deletion, health-data use, and purchases before submission. Check exceptions and
regional purchase rules rather than assuming one rule applies everywhere.

Treat weight, nutrition, and goal records as sensitive:

- Exclude raw health fields from analytics, crash reports, and session replay.
- Avoid advertising trackers on authenticated health screens.
- Provide data export, account deletion, and a defined retention policy.
- Obtain separate consent for optional device-health integrations.
- Document third-party data recipients and purposes.
- Choose hosting regions intentionally.

HIPAA does not automatically apply, and managed hosting does not establish
compliance. Depending on users and relationships, GDPR, consumer-health privacy
laws, and U.S. health-breach obligations may apply. Obtain jurisdiction-specific
advice before launch.

## 9. Delivery phases and release gates

Planning assumption: two experienced engineers, part-time design support, and
access to a registered dietitian or qualified nutrition reviewer. Durations are
estimates, not commitments; phases can overlap where dependencies permit.

| Phase | Duration | Deliverable and gate |
| --- | --- | --- |
| 1. Product and scientific foundation | 2-3 weeks | Audience, calculation specification, safeguards, design prototype, provider licensing decision |
| 2. Web MVP | 5-7 weeks | Anonymous calculator, Google login, saved goals, macros, weight logging, clear charts |
| 3. Food and recipe planning | 4-6 weeks | Food logging, nutrient coverage, filtered recipes, servings, saved plans |
| 4. Beta hardening | 3-4 weeks | Accessibility, privacy workflows, monitoring, provider failures, calculation review |
| 5. Native iOS MVP | 6-8 weeks | Mobile logging, shared accounts, synchronization, Apple login, submission readiness |
| 6. Advanced personalization | After real usage data | Adaptive estimates, validated forecasts, HealthKit, smarter weekly plans, subscriptions |

Indicative milestones: a web beta in 10-16 weeks, a fuller web release in
14-20 weeks, and sequential web/iOS delivery in approximately 20-28 weeks.
Recipe integration and scientific validation can materially affect estimates.

Actual prerequisites:

- Phase 1 decisions and reviewed calculation boundaries precede recommendations
  in phase 2.
- Food logging and provider rights precede claims about nutrient intake and
  persistent meal plans in phase 3.
- Beta hardening gates public release of the corresponding features.
- Shared account and API contracts precede native synchronization; mobile design
  can begin earlier.
- Adaptive estimates require usable longitudinal records and method validation.

### MVP boundary

Include the calculator, saved profiles, goal pace, macro targets, weight trends,
and transparent estimates. Add initial preference-based recipe discovery once
provider terms are settled.

Detailed micronutrient intake analysis belongs with food logging in the next
phase. Before that, show reference targets only, not actual intake or adequacy.

Defer photo-based calorie estimation, unrestricted AI coaching, social feeds,
clinical meal plans, and extensive wearable integrations.

## 10. Implementation and quality gates

For each feature, define observable acceptance criteria, implement the smallest
complete flow, and verify failure behavior as well as the happy path.

Before release, verify:

- Calculation reference cases and metric/imperial consistency.
- Invalid inputs, unsupported populations, and infeasible goals.
- Macro feasibility and calorie consistency within documented tolerances.
- Missing nutrient values, coverage, reference units, and provenance.
- Account isolation, authentication lifecycle, export, and deletion.
- Recipe exclusions, portion changes, and provider-failure behavior.
- Planned-versus-consumed totals and incomplete-log treatment.
- Chart accessibility and mobile interaction.
- Offline synchronization and imported-record deduplication when introduced.

Keep calculations independent from presentation and providers. Do not replace
errors with success-shaped defaults, silently weaken constraints, or use
generated text as the source of nutritional truth.

## 11. Product success metrics

| Metric | Why it matters |
| --- | --- |
| Calculator completion | Understandable onboarding |
| Saved-plan activation | Results worth returning to |
| Four-week retention | Support for an ongoing habit |
| Logging completeness | Evidence quality for adaptive estimates |
| Recipe saves and reported preparation | Practical usefulness of recommendations |
| Plan-generation latency and cost | Scalable experience |
| Forecast error on suitable records | Reliability of projections |

Do not make total weight lost the primary success metric. Maintenance,
sustainable gain, and improved planning are valid outcomes.

## 12. Budget and business model

For a small beta, allow approximately $100-$400 per month for core hosting and
operational services, excluding labor, commercial recipe licensing, substantial
AI usage, legal advice, and professional nutrition review. This is a planning
allowance, not verified vendor pricing.

Obtain provider quotes before promising extensive meal planning; API terms and
usage costs can dominate the budget.

Proposed packaging:

- Free: calculator, basic targets, limited tracking.
- Paid: personalized weekly plans, advanced analysis, shopping lists, and
  convenience integrations.

Keep explanations, safety safeguards, account deletion, and data export
available regardless of subscription.

## 13. Decisions to resolve before implementation

- Supported launch countries, reference standards, and privacy obligations.
- Reviewed eligibility rules, intake boundaries, and goal-pace mappings.
- Recipe provider and persistent-storage/offline rights.
- Exact nutrient coverage and completeness criteria.
- Calculation uncertainty presentation and forecast validation method.
- Mobile synchronization conflicts and HealthKit import scope.
- Subscription scope after evidence of repeat usage.

Do not invent numerical health thresholds or assume provider rights to unblock
delivery. Resolve these dependencies explicitly at the relevant phase.

## 14. Reference documentation

Use primary documentation and recheck policy, licensing, quotas, and SDK
compatibility at implementation time:

- [NIDDK Body Weight Planner](https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner)
- [NIH nutrient recommendations and Dietary Reference Intakes](https://ods.od.nih.gov/HealthInformation/nutrientrecommendations.aspx)
- [USDA FoodData Central API guide](https://fdc.nal.usda.gov/api-guide/)
- [Edamam recipe API](https://developer.edamam.com/edamam-recipe-api)
- [Spoonacular food API](https://spoonacular.com/food-api)
- [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/)
- [Expo with Supabase](https://docs.expo.dev/guides/using-supabase/)
- [Supabase Google authentication](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Supabase Apple authentication](https://supabase.com/docs/guides/auth/social-sign-in/auth-apple)

The delivery strategy is to establish a trustworthy calculator and tracking
experience first, add preference-aware recipes next, and build iOS around the
workflows users actually repeat.
