import { getDb, seedDatabase } from './index';

async function main() {
  console.log('Seeding Coy database...');
  const db = await getDb();
  seedDatabase(db);
  console.log('Database successfully initialized and seeded with 34 mock profiles and 12 incoming likes to user_me.');
}

main().catch((err) => {
  console.error('Error seeding database:', err);
  process.exit(1);
});
