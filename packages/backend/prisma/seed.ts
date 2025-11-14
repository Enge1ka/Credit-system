import { PrismaClient } from '@prisma/client';
import { Decimal } from 'decimal.js';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // 1. Seed Clients
  const alice = await prisma.client.create({
    data: {
      fullName: 'Alice Smith',
      phone: '260977111111',
      email: 'alice@example.com',
    },
  });

  const bob = await prisma.client.create({
    data: {
      fullName: 'Bob Johnson',
      phone: '260977222222',
      email: 'bob@example.com',
    },
  });

  const carol = await prisma.client.create({
    data: {
      fullName: 'Carol Williams',
      phone: '260977333333',
      email: 'carol@example.com',
    },
  });

  const daniel = await prisma.client.create({
    data: {
      fullName: 'Daniel Brown',
      phone: '260977444444',
      email: 'daniel@example.com',
    },
  });

  const emily = await prisma.client.create({
    data: {
      fullName: 'Emily Jones',
      phone: '260977555555',
      email: 'emily@example.com',
    },
  });

  console.log('Seeded 5 clients.');

  // 2. Seed Items
  const starlinkKit = await prisma.item.create({
    data: {
      name: 'Starlink Kit',
      unitPrice: new Decimal('13000.00'),
      sku: 'STLK-001',
    },
  });

  const starlinkMini = await prisma.item.create({
    data: {
      name: 'Starlink Mini',
      unitPrice: new Decimal('8300.00'),
      sku: 'STLK-MINI-001',
    },
  });

  const installation = await prisma.item.create({
    data: {
      name: 'Installation Service',
      unitPrice: new Decimal('2500.00'),
      sku: 'INSTL-001',
    },
  });

  console.log('Seeded 3 items.');

  // 3. Seed Sales
  // Sale 1 for Alice (with one overdue schedule)
  const sale1StartDate = new Date();
  sale1StartDate.setDate(sale1StartDate.getDate() - 60); // 60 days ago

  await prisma.sale.create({
    data: {
      clientId: alice.id,
      totalAmount: new Decimal('13000.00'),
      downPayment: new Decimal('4000.00'),
      principal: new Decimal('9000.00'),
      months: 6,
      startDate: sale1StartDate,
      monthlyNominal: new Decimal('1500.00'),
      SaleItem: {
        create: {
          itemId: starlinkKit.id,
          quantity: 1,
          price: starlinkKit.unitPrice,
        },
      },
      Schedule: {
        create: [
          // Due ~30 days ago (will be overdue)
          { dueDate: new Date(new Date(sale1StartDate).setMonth(sale1StartDate.getMonth() + 1)), expectedAmount: new Decimal('1500.00'), principalDue: new Decimal('1500.00'), status: 'pending' },
          // Due ~today
          { dueDate: new Date(new Date(sale1StartDate).setMonth(sale1StartDate.getMonth() + 2)), expectedAmount: new Decimal('1500.00'), principalDue: new Decimal('1500.00'), status: 'pending' },
          { dueDate: new Date(new Date(sale1StartDate).setMonth(sale1StartDate.getMonth() + 3)), expectedAmount: new Decimal('1500.00'), principalDue: new Decimal('1500.00'), status: 'pending' },
          { dueDate: new Date(new Date(sale1StartDate).setMonth(sale1StartDate.getMonth() + 4)), expectedAmount: new Decimal('1500.00'), principalDue: new Decimal('1500.00'), status: 'pending' },
          { dueDate: new Date(new Date(sale1StartDate).setMonth(sale1StartDate.getMonth() + 5)), expectedAmount: new Decimal('1500.00'), principalDue: new Decimal('1500.00'), status: 'pending' },
          { dueDate: new Date(new Date(sale1StartDate).setMonth(sale1StartDate.getMonth() + 6)), expectedAmount: new Decimal('1500.00'), principalDue: new Decimal('1500.00'), status: 'pending' },
        ],
      },
    },
  });

  // Sale 2 for Bob
  await prisma.sale.create({
    data: {
      clientId: bob.id,
      totalAmount: new Decimal('8300.00'),
      downPayment: new Decimal('2000.00'),
      principal: new Decimal('6300.00'),
      months: 4,
      startDate: new Date(),
      monthlyNominal: new Decimal('1575.00'),
      SaleItem: { create: { itemId: starlinkMini.id, quantity: 1, price: starlinkMini.unitPrice } },
    },
  });

  // Sale 3 for Carol
  await prisma.sale.create({
    data: {
      clientId: carol.id,
      totalAmount: new Decimal('15800.00'),
      downPayment: new Decimal('5000.00'),
      principal: new Decimal('10800.00'),
      months: 8,
      startDate: new Date(),
      monthlyNominal: new Decimal('1350.00'),
      SaleItem: {
        create: [
          { itemId: starlinkKit.id, quantity: 1, price: starlinkKit.unitPrice },
          { itemId: installation.id, quantity: 1, price: installation.unitPrice },
        ],
      },
    },
  });

  // Sale 4 for Daniel
  await prisma.sale.create({
    data: {
      clientId: daniel.id,
      totalAmount: new Decimal('13000.00'),
      downPayment: new Decimal('3000.00'),
      principal: new Decimal('10000.00'),
      months: 12,
      startDate: new Date(),
      monthlyNominal: new Decimal('833.33'), // Example of rounding
      SaleItem: { create: { itemId: starlinkKit.id, quantity: 1, price: starlinkKit.unitPrice } },
    },
  });

  console.log('Seeded 4 sales.');
  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
