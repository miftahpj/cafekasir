/**
 * Seed Script — Café POS
 * Jalankan: npm run db:seed
 *
 * Script ini akan membuat:
 *  - 1 akun admin  (username: admin, password: admin123)
 *  - 1 akun kasir  (username: kasir, password: kasir123)
 *  - 12 item menu  (makanan & minuman)
 */

import 'dotenv/config'
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import * as schema from './schema.js'

if (!process.env.DATABASE_URL) {
  console.error('❌  DATABASE_URL tidak ditemukan di .env')
  process.exit(1)
}

const sql = neon(process.env.DATABASE_URL)
const db  = drizzle(sql, { schema })

// ── Users ─────────────────────────────────────────────────
const usersData = [
  { username: 'admin',  password: 'admin123',  role: 'admin'    },
  { username: 'kasir',  password: 'kasir123',  role: 'cashier'  },
]

// ── Menus ─────────────────────────────────────────────────
const menusData = [
  // Minuman
  { name: 'Americano',       category: 'drink', price: '22000', description: 'Espresso + air panas' },
  { name: 'Cappuccino',      category: 'drink', price: '28000', description: 'Espresso + steamed milk + foam' },
  { name: 'Caffe Latte',     category: 'drink', price: '30000', description: 'Espresso + banyak steamed milk' },
  { name: 'Matcha Latte',    category: 'drink', price: '32000', description: 'Matcha premium + susu' },
  { name: 'Es Kopi Susu',    category: 'drink', price: '25000', description: 'Kopi + susu segar + es batu' },
  { name: 'Es Teh Manis',    category: 'drink', price: '10000', description: 'Teh manis dingin segar' },
  { name: 'Lemon Tea',       category: 'drink', price: '18000', description: 'Teh + perasan lemon segar' },
  // Makanan
  { name: 'Croissant Butter',  category: 'food', price: '25000', description: 'Croissant renyah mentega premium' },
  { name: 'Sandwich Ayam',     category: 'food', price: '38000', description: 'Roti gandum + ayam + sayuran segar' },
  { name: 'Roti Bakar Coklat', category: 'food', price: '20000', description: 'Roti tawar + selai coklat hazelnut' },
  { name: 'Scrambled Egg',     category: 'food', price: '32000', description: 'Telur orak-arik lembut + toast' },
  { name: 'Banana Cake',       category: 'food', price: '28000', description: 'Kue pisang homemade lembut' },
]

async function seed() {
  console.log('🌱  Memulai proses seeding...\n')

  // Seed Users
  for (const u of usersData) {
    const existing = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.username, u.username))
      .limit(1)

    if (existing.length > 0) {
      console.log(`   ⚠️  User "${u.username}" sudah ada, dilewati.`)
      continue
    }

    const hashed = await bcrypt.hash(u.password, 10)
    await db.insert(schema.users).values({
      username: u.username,
      password: hashed,
      role:     u.role,
    })
    console.log(`   ✅  User "${u.username}" (${u.role}) berhasil dibuat.`)
  }

  console.log()

  // Seed Menus
  for (const m of menusData) {
    const existing = await db
      .select()
      .from(schema.menus)
      .where(eq(schema.menus.name, m.name))
      .limit(1)

    if (existing.length > 0) {
      console.log(`   ⚠️  Menu "${m.name}" sudah ada, dilewati.`)
      continue
    }

    await db.insert(schema.menus).values(m)
    console.log(`   ✅  Menu "${m.name}" (${m.category}) — Rp ${Number(m.price).toLocaleString('id-ID')}`)
  }

  console.log('\n🎉  Seeding selesai!')
  console.log('\n📋  Akun Login:')
  console.log('   Admin  → username: admin   | password: admin123')
  console.log('   Kasir  → username: kasir   | password: kasir123\n')
  process.exit(0)
}

seed().catch((err) => {
  console.error('❌  Seeding gagal:', err)
  process.exit(1)
})
