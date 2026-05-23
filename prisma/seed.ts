import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import bcrypt from 'bcryptjs'

const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  const passwordHash = await bcrypt.hash('admin123', 12)

  const society = await prisma.society.upsert({
    where: { id: 'society-demo' },
    update: {},
    create: {
      id: 'society-demo',
      name: 'Shree Ganesh Cooperative Housing Society',
      address: 'Plot No. 42, Sector 15',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411057',
      totalFlats: 48,
      defaultMaintenance: 3500,
    },
  })

  console.log(`Created society: ${society.name}`)

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@society.com' },
    update: {},
    create: {
      id: 'user-admin',
      name: 'Rajesh Patil',
      email: 'admin@society.com',
      phone: '+91 98765 43210',
      passwordHash,
      role: 'SOCIETY_ADMIN',
      societyId: society.id,
    },
  })

  const treasurer = await prisma.user.upsert({
    where: { email: 'treasurer@society.com' },
    update: {},
    create: {
      id: 'user-treasurer',
      name: 'Sunita Deshmukh',
      email: 'treasurer@society.com',
      phone: '+91 98765 43211',
      passwordHash,
      role: 'TREASURER',
      societyId: society.id,
    },
  })

  const collector = await prisma.user.upsert({
    where: { email: 'collector@society.com' },
    update: {},
    create: {
      id: 'user-collector',
      name: 'Amit Sharma',
      email: 'collector@society.com',
      phone: '+91 98765 43212',
      passwordHash,
      role: 'COLLECTOR',
      societyId: society.id,
    },
  })

  await prisma.user.upsert({
    where: { email: 'member@society.com' },
    update: {},
    create: {
      id: 'user-member',
      name: 'Priya Kulkarni',
      email: 'member@society.com',
      phone: '+91 98765 43213',
      passwordHash,
      role: 'MEMBER',
      societyId: society.id,
    },
  })

  console.log('Created users')

  const blockA = await prisma.block.upsert({
    where: { societyId_name: { societyId: society.id, name: 'Block A' } },
    update: {},
    create: {
      id: 'block-a',
      name: 'Block A',
      societyId: society.id,
    },
  })

  const blockB = await prisma.block.upsert({
    where: { societyId_name: { societyId: society.id, name: 'Block B' } },
    update: {},
    create: {
      id: 'block-b',
      name: 'Block B',
      societyId: society.id,
    },
  })

  console.log('Created blocks')

  const flats = [
    { id: 'flat-a101', flatNumber: '101', floor: 1, blockId: blockA.id, ownerName: 'Priya Kulkarni', maintenance: 3500 },
    { id: 'flat-a102', flatNumber: '102', floor: 1, blockId: blockA.id, ownerName: 'Vikram Joshi', maintenance: 3500 },
    { id: 'flat-a201', flatNumber: '201', floor: 2, blockId: blockA.id, ownerName: 'Meena Iyer', maintenance: 3500 },
    { id: 'flat-a202', flatNumber: '202', floor: 2, blockId: blockA.id, ownerName: 'Suresh Rao', maintenance: 3500 },
    { id: 'flat-b101', flatNumber: '101', floor: 1, blockId: blockB.id, ownerName: 'Anita Patil', maintenance: 4000 },
    { id: 'flat-b102', flatNumber: '102', floor: 1, blockId: blockB.id, ownerName: 'Deepak More', maintenance: 4000 },
  ]

  for (const flat of flats) {
    await prisma.flat.upsert({
      where: { id: flat.id },
      update: {},
      create: {
        id: flat.id,
        flatNumber: flat.flatNumber,
        floor: flat.floor,
        blockId: flat.blockId,
        ownerName: flat.ownerName,
        ownerPhone: '+91 98765 00000',
        maintenance: flat.maintenance,
        isOccupied: true,
      },
    })
  }

  console.log('Created flats')

  await prisma.user.update({
    where: { id: 'user-member' },
    data: { flatId: 'flat-a101' },
  })

  const cycle = await prisma.maintenanceCycle.upsert({
    where: { id: 'cycle-jan-2026' },
    update: {},
    create: {
      id: 'cycle-jan-2026',
      name: 'January 2026',
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-01-31'),
      amount: 3500,
      societyId: society.id,
    },
  })

  console.log('Created maintenance cycle')

  await prisma.payment.create({
    data: {
      flatId: 'flat-a101',
      cycleId: cycle.id,
      amount: 3500,
      paymentMethod: 'UPI',
      paymentDate: new Date('2026-01-05'),
      referenceNumber: 'UPI2026010500001',
      collectedById: collector.id,
    },
  })

  await prisma.payment.create({
    data: {
      flatId: 'flat-a102',
      cycleId: cycle.id,
      amount: 3500,
      paymentMethod: 'BANK_TRANSFER',
      paymentDate: new Date('2026-01-08'),
      referenceNumber: 'NEFT2026010800001',
      collectedById: collector.id,
    },
  })

  await prisma.payment.create({
    data: {
      flatId: 'flat-b101',
      cycleId: cycle.id,
      amount: 4000,
      paymentMethod: 'CASH',
      paymentDate: new Date('2026-01-10'),
      collectedById: collector.id,
    },
  })

  console.log('Created sample payments')

  await prisma.expense.create({
    data: {
      title: 'Water Tank Cleaning',
      description: 'Quarterly cleaning of overhead water tanks for Block A and B',
      amount: 5000,
      category: 'WATER_SUPPLY',
      expenseDate: new Date('2026-01-12'),
      vendor: 'CleanWater Services',
      billNumber: 'CW-2026-001',
      societyId: society.id,
      createdById: treasurer.id,
      approvedById: adminUser.id,
      approvedAt: new Date('2026-01-13'),
      status: 'APPROVED',
    },
  })

  await prisma.expense.create({
    data: {
      title: 'Security Guard Salary - January',
      description: 'Monthly salary for 4 security guards',
      amount: 48000,
      category: 'SECURITY',
      expenseDate: new Date('2026-01-31'),
      vendor: 'SecureGuard Pvt Ltd',
      billNumber: 'SG-JAN-2026',
      societyId: society.id,
      createdById: treasurer.id,
      status: 'PENDING',
    },
  })

  await prisma.expense.create({
    data: {
      title: 'Lift AMC Payment',
      description: 'Annual maintenance contract for both lifts',
      amount: 15000,
      category: 'LIFT_MAINTENANCE',
      expenseDate: new Date('2026-01-15'),
      vendor: 'Otis Elevators',
      billNumber: 'OTIS-2026-015',
      societyId: society.id,
      createdById: treasurer.id,
      approvedById: adminUser.id,
      approvedAt: new Date('2026-01-15'),
      status: 'APPROVED',
    },
  })

  console.log('Created sample expenses')

  console.log('\nSeed completed successfully!')
  console.log('\nDemo accounts (password: admin123):')
  console.log('  Admin:      admin@society.com')
  console.log('  Treasurer:  treasurer@society.com')
  console.log('  Collector:  collector@society.com')
  console.log('  Member:     member@society.com')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
