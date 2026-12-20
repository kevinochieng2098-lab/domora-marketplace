# DOMORA Hybrid Marketplace

## Product direction

**DOMORA** is a Kenyan hybrid marketplace combining online product purchases with classified listings and direct buyer-seller contact.

## Categories

| Category | Example listings |
|---|---|
| Electronics | Phones, laptops and TVs |
| Fashion | Clothes, shoes and accessories |
| Home & Furniture | Beds, sofas and appliances |
| Vehicles | Cars, motorcycles and spare parts |
| Property | Houses, apartments and land |
| Agriculture | Farm produce and equipment |
| Beauty | Cosmetics and personal care |
| Sports | Equipment and accessories |
| Books | Educational materials and stationery |
| Services | Professional and local services |

## Marketplace model

- **Product checkout:** product listings can be put in a cart and ordered online.
- **Classifieds:** vehicles, property and other direct listings connect a buyer with a seller without pretending the item went through cart checkout.
- **Services:** service listings are discoverable and link customers to the provider.
- **Seller approval:** seller applications and new listings require admin review before the seller can list or the listing becomes public.
- **Kenyan context:** prices use KSh and checkout offers M-Pesa, Airtel Money, Visa, Mastercard and bank transfer.

## Main pages

| Page | Purpose | Current foundation |
|---|---|---|
| Home | Marketplace homepage | Implemented |
| Shop | Browse listings | Implemented |
| Categories | Browse by category | Implemented |
| Product Details | View listing and seller details | Implemented |
| Search | Search available listings | Implemented in loaded catalog |
| Cart | Review product quantities and totals | Implemented |
| Checkout | Submit product order | Order API; payment provider not connected |
| My Orders | See order status | Implemented |
| Sell on DOMORA | Seller application / create listing | Implemented |
| Seller Dashboard | View seller listings | Implemented |
| Buyer Dashboard | Account overview | Foundation |
| Wishlist | Save listings | Browser-persisted |
| Messages | Buyer/seller messages about a listing | Implemented |
| Admin Dashboard | Approve sellers and listings | Implemented |
| About Us | Marketplace information | Implemented |
| Contact Us | Support information | Implemented |

## Kenyan payments

Checkout records the selected payment method on the order. Connecting M-Pesa Daraja, Airtel Money, card processing, or bank settlement requires provider credentials, callback URLs, and production verification. Orders remain `pending_payment` until a payment integration confirms settlement. Do not treat an order request as proof of payment.

## Platform protections

- Password-based buyer accounts and bearer-token API authentication.
- Role checks for buyers, approved sellers, and admins.
- Seller application and listing moderation.
- Order totals are calculated from server-side listing prices.
- Cart contents are rechecked against active products before an order is created.
- Buyer and seller conversations are constrained to active marketplace listings.
- M-Pesa, payment providers, Cloudinary image storage, ratings/reviews, tracking, and AI recommendations require future provider or product work; they are not represented as live integrations.

## Technology

- React, Vite, Tailwind CSS
- Laravel 11, Sanctum, PHP 8.2+
- MySQL 8
- Docker Compose for local development
- Future integration points: M-Pesa Daraja, Cloudinary, WhatsApp
