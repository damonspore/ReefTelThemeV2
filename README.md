# ReefTel Theme V2

Custom Shopify 2.0 theme for **Reef Telecom** — a B2B e-commerce company selling refurbished and new enterprise-grade telecom, networking, and AI hardware.

## Features

- **Shopify Online Store 2.0** — JSON templates, modular sections, fully customizable via the theme editor
- **SEO-first architecture** — Semantic HTML5, JSON-LD structured data (Product, Organization, WebSite, BreadcrumbList, FAQPage, Article), meta tag system with metafield overrides, Open Graph and Twitter Cards
- **CRO-optimized** — Sticky header, predictive search, AJAX cart drawer with upsells, quick-add product cards, sticky add-to-cart bar, exit-intent popup, free shipping progress bar
- **Performance-focused** — Critical CSS inlining, deferred JS loading, responsive images with srcset/sizes, lazy loading, WebP via Shopify CDN
- **Accessible** — WCAG 2.1 AA target, skip-to-content link, ARIA labels, keyboard navigation, focus trapping, prefers-reduced-motion support
- **Ocean-inspired design** — Deep navy, reef teal, and coral color palette with wave dividers and subtle aquatic motifs

## Directory Structure

```
├── assets/          CSS, JS, images
├── blocks/          Nestable block components
├── config/          Theme settings schema and defaults
├── layout/          Page layout wrappers
├── locales/         Translation files
├── sections/        Customizable page sections
├── snippets/        Reusable Liquid partials
└── templates/       JSON page templates + customer Liquid templates
```

## Templates

| Template | Description |
|----------|-------------|
| `index.json` | Homepage with 10 sections |
| `product.json` | Product detail page with gallery, tabs, FAQ, recommendations |
| `collection.json` | Collection page with AJAX filters, sort, infinite scroll |
| `cart.json` | Cart page fallback |
| `blog.json` | Blog listing |
| `article.json` | Blog article (long-form SEO) |
| `page.json` | Generic page |
| `page.about.json` | About / Mission page |
| `page.contact.json` | Contact page with form |
| `page.faq.json` | FAQ page |
| `search.json` | Search results |
| `404.json` | Custom 404 page |
| `customers/*` | Login, register, account, order, password reset |

## Sections (Reusable)

Hero banner, announcement bar, featured collection, category cards, brand logo bar, value propositions, mission story, testimonials, blog posts, newsletter, trust badges, FAQ accordion, rich text, image with text, video embed, comparison table, stats counter, contact form, custom Liquid, product recommendations, recently viewed, SEO content

## Development

### Prerequisites

- [Shopify CLI](https://shopify.dev/docs/themes/tools/cli) 3.x+
- A Shopify development store

### Local Development

```bash
shopify theme dev --store=your-store.myshopify.com
```

### Linting

```bash
shopify theme check
```

### Deployment

```bash
shopify theme push --store=your-store.myshopify.com
```

## Design System

### Colors

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary-dark` | `#0A1628` | Primary dark, header, footer |
| `--color-accent-teal` | `#00B4D8` | Primary accent, links, badges |
| `--color-accent-coral` | `#FF6B6B` | CTA buttons, sale badges |
| `--color-bg-sand` | `#F8F9FA` | Light backgrounds |
| `--color-bg-seafoam` | `#E0F7FA` | Feature section backgrounds |
| `--color-text` | `#1A1A2E` | Body text |

### Typography

- **Headings**: DM Sans (700)
- **Body**: Inter (400)

### CSS Conventions

- BEM naming: `.block__element--modifier`
- CSS custom properties for all design tokens
- 0-1-0 specificity target (single class selectors)
- Mobile-first responsive breakpoints: 749px, 989px

### JavaScript Conventions

- Vanilla JS, no jQuery
- Module pattern with IIFE or object literals
- All non-critical JS deferred
- Cart API via `ReefTel.cart` namespace
- Event bus via `ReefTel.events`

## Structured Data

The theme outputs JSON-LD for:

- **Organization** — on every page
- **WebSite + SearchAction** — on every page (sitelinks search box)
- **Product** — on PDPs (price, SKU, brand, condition, availability)
- **BreadcrumbList** — on all interior pages
- **FAQPage** — on pages with FAQ accordion sections
- **Article** — on blog article pages

## License

Proprietary. Copyright Reef Telecom.
