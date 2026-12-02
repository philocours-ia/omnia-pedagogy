# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Secondary-school learners in Madagascar studying in Terminale and people purchasing learning documents.

## Product Purpose

Akademia provides secondary-school courses and sells learning documents. The first release establishes the unified Terminale learner experience.

## Positioning

Learners are grouped in one Terminale class. Subjects and courses may be organized by subject, but students are not divided into L, S, OSE, or other series.

## Operating Context

Learners move from Terminale to a subject and then to a course. Document purchases are paid online through MVola when merchant access is configured.

## Capabilities and Constraints

- The first platform foundation includes the Terminale class, subjects, courses, a priced document catalog, orders, and MVola payment handling.
- MVola credentials are server-side configuration only. No credentials are committed or exposed to the browser.
- Without merchant access, payment behavior must remain an explicit sandbox/mock flow, not appear to be a live charge.
- Subject and curriculum details must be checked against the Malagasy Ministry of Education's official PE T12, RAPE T12, and lycée coefficients/hour documents before publication.
- Official documents must not be copied, redistributed, or marketed without rights confirmation.

## Evidence on Hand

- The user-provided request describes the platform as “Akademia” and asks for a secondary education platform, especially lycée in Madagascar, beginning with Terminale.
- The Ministry of Education digital library lists PE T12, RAPE T12 materials for L, S, and OSE, and a lycée coefficients/hour document: https://plateforme.education.mg/bibliotheque-numerique/
- No licensed course content, official document distribution rights, real catalog/pricing, or MVola merchant credentials have been provided.

## Product Principles

- Keep all Terminale learners together regardless of series.
- Organize learning by subject and course without implying series-specific student groups.
- Distinguish demonstrations and pending payments from real paid orders.
- Keep payment secrets on the server and make provider errors recoverable.

## Accessibility & Inclusion

The learner experience is mobile-first and in French.
