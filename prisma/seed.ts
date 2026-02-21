import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data so the seed is idempotent
  await prisma.deathEvent.deleteMany();
  await prisma.maintenanceEvent.deleteMany();
  await prisma.waterParameter.deleteMany();
  await prisma.tank.deleteMany();

  const reef = await prisma.tank.create({ data: { name: 'Reef Display' } });
  const freshwater = await prisma.tank.create({ data: { name: 'Community Freshwater' } });

  // --- Water parameters: Reef tank (past 8 weeks, twice weekly) ---
  const reefParams: { tankId: number; ph: number; temperature: number; createdAt: Date }[] = [];
  for (let week = 8; week >= 0; week--) {
    for (const dayOffset of [0, 3]) {
      const date = new Date();
      date.setDate(date.getDate() - week * 7 - dayOffset);
      reefParams.push({
        tankId: reef.id,
        ph: parseFloat((8.1 + (Math.random() * 0.2 - 0.1)).toFixed(2)),
        temperature: parseFloat((25.5 + (Math.random() * 1.0 - 0.5)).toFixed(1)),
        createdAt: date,
      });
    }
  }
  await prisma.waterParameter.createMany({ data: reefParams });

  // --- Water parameters: Freshwater tank (past 8 weeks, weekly) ---
  const fwParams: { tankId: number; ph: number; temperature: number; createdAt: Date }[] = [];
  for (let week = 8; week >= 0; week--) {
    const date = new Date();
    date.setDate(date.getDate() - week * 7);
    fwParams.push({
      tankId: freshwater.id,
      ph: parseFloat((7.0 + (Math.random() * 0.4 - 0.2)).toFixed(2)),
      temperature: parseFloat((24.0 + (Math.random() * 1.0 - 0.5)).toFixed(1)),
      createdAt: date,
    });
  }
  await prisma.waterParameter.createMany({ data: fwParams });

  // --- Maintenance events: Reef tank ---
  const reefMaintenanceDates = [84, 70, 56, 42, 35, 28, 21, 14, 7, 2].map((d) => {
    const date = new Date();
    date.setDate(date.getDate() - d);
    return date;
  });

  await prisma.maintenanceEvent.createMany({
    data: [
      { tankId: reef.id, type: 'water_change', description: '20% water change with RO/DI water', createdAt: reefMaintenanceDates[0] },
      { tankId: reef.id, type: 'filter_clean', description: 'Cleaned sump filter socks', createdAt: reefMaintenanceDates[1] },
      { tankId: reef.id, type: 'water_change', description: '20% water change', createdAt: reefMaintenanceDates[2] },
      { tankId: reef.id, type: 'coral_frag', description: 'Fragged hammer coral, added 2 new acropora frags', createdAt: reefMaintenanceDates[3] },
      { tankId: reef.id, type: 'water_change', description: '25% water change, cleaned glass', createdAt: reefMaintenanceDates[4] },
      { tankId: reef.id, type: 'dosing_adjustment', description: 'Increased calcium/alkalinity 2-part dosing by 5ml/day', createdAt: reefMaintenanceDates[5] },
      { tankId: reef.id, type: 'water_change', description: '20% water change', createdAt: reefMaintenanceDates[6] },
      { tankId: reef.id, type: 'filter_clean', description: 'Replaced filter socks and cleaned skimmer cup', createdAt: reefMaintenanceDates[7] },
      { tankId: reef.id, type: 'water_change', description: '20% water change, vacuumed sandbed', createdAt: reefMaintenanceDates[8] },
      { tankId: reef.id, type: 'water_change', description: '15% water change', createdAt: reefMaintenanceDates[9] },
    ],
  });

  // --- Maintenance events: Freshwater tank ---
  const fwMaintenanceDates = [60, 45, 30, 20, 10, 4].map((d) => {
    const date = new Date();
    date.setDate(date.getDate() - d);
    return date;
  });

  await prisma.maintenanceEvent.createMany({
    data: [
      { tankId: freshwater.id, type: 'water_change', description: '30% water change, vacuumed gravel', createdAt: fwMaintenanceDates[0] },
      { tankId: freshwater.id, type: 'filter_clean', description: 'Rinsed filter media in old tank water', createdAt: fwMaintenanceDates[1] },
      { tankId: freshwater.id, type: 'water_change', description: '25% water change', createdAt: fwMaintenanceDates[2] },
      { tankId: freshwater.id, type: 'plant_trim', description: 'Trimmed java fern and amazon sword, replanted stem cuttings', createdAt: fwMaintenanceDates[3] },
      { tankId: freshwater.id, type: 'water_change', description: '30% water change, added Seachem Prime', createdAt: fwMaintenanceDates[4] },
      { tankId: freshwater.id, type: 'water_change', description: '25% water change', createdAt: fwMaintenanceDates[5] },
    ],
  });

  // --- Death events ---
  const reefDeathDate = new Date();
  reefDeathDate.setDate(reefDeathDate.getDate() - 49);
  await prisma.deathEvent.create({
    data: {
      tankId: reef.id,
      description: 'Clownfish — found deceased, possible aggression from damselfish',
      createdAt: reefDeathDate,
    },
  });

  const fwDeathDate1 = new Date();
  fwDeathDate1.setDate(fwDeathDate1.getDate() - 38);
  await prisma.deathEvent.create({
    data: {
      tankId: freshwater.id,
      description: 'Neon tetra x2 — likely neon tetra disease, removed immediately',
      createdAt: fwDeathDate1,
    },
  });

  const fwDeathDate2 = new Date();
  fwDeathDate2.setDate(fwDeathDate2.getDate() - 12);
  await prisma.deathEvent.create({
    data: {
      tankId: freshwater.id,
      description: 'Corydoras — old age (approx. 5 years)',
      createdAt: fwDeathDate2,
    },
  });

  console.log('Seed complete: 2 tanks, water parameters, maintenance events, and death events created.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
