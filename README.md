# Aquarium Diary

A personal aquarium management app for tracking water parameters, maintenance, livestock, and tank health over time.

## Features

- **Tank management** — create and manage multiple tanks (freshwater or saltwater)
- **Water parameter logging** — record pH, temperature, ammonia, nitrite, nitrate, GH, KH, salinity, calcium, alkalinity, and magnesium with optional comments
- **Water parameter charts** — visualize parameter trends over time with interactive line charts
- **Water change logging** — log water changes with volume percentage and notes
- **Filter cleaning log** — track filter maintenance history per tank
- **Livestock tracking** — manage fish and invertebrate counts; log additions and deaths
- **Additive/supplement log** — record fertilizers, medications, and treatments with quantities
- **Unified tank log timeline** — a single chronological view of all events for a tank with filtering

## Tech Stack

- [Next.js 14](https://nextjs.org/) (App Router)
- [Prisma](https://www.prisma.io/) with SQLite
- [Tailwind CSS](https://tailwindcss.com/)
- [Recharts](https://recharts.org/)
- [Zod](https://zod.dev/) for validation
- TypeScript

## Prerequisites

- Node.js 18+
- npm

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure the database**

   Create a `.env` file in the project root:

   ```
   DATABASE_URL="file:./prisma/dev.db"
   ```

3. **Run migrations**

   ```bash
   npm run db:migrate
   ```

4. **Seed the database** *(optional)*

   ```bash
   npm run db:seed
   ```

## Running

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Other Scripts

| Script | Description |
|---|---|
| `npm run build` | Build for production |
| `npm run start` | Start the production server |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Seed the database with sample data |
