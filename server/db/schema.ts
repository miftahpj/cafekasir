import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  decimal,
  timestamp,
  boolean,
  date,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// ─── USERS ───────────────────────────────────────────────────────────────────
export const users = pgTable('users', {
  id:        serial('id').primaryKey(),
  username:  varchar('username', { length: 50 }).notNull().unique(),
  password:  varchar('password', { length: 255 }).notNull(),
  role:      varchar('role', { length: 20 }).notNull().default('cashier'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// ─── MENUS ───────────────────────────────────────────────────────────────────
export const menus = pgTable('menus', {
  id:          serial('id').primaryKey(),
  name:        varchar('name', { length: 100 }).notNull(),
  category:    varchar('category', { length: 50 }).notNull(),
  price:       decimal('price', { precision: 12, scale: 2 }).notNull(),
  description: text('description'),
  isAvailable: boolean('is_available').notNull().default(true),
  createdAt:   timestamp('created_at').defaultNow().notNull(),
})

// ─── TRANSACTIONS ─────────────────────────────────────────────────────────────
export const transactions = pgTable('transactions', {
  id:             serial('id').primaryKey(),
  noAntrian:      integer('no_antrian').notNull(),
  tanggalAntrian: date('tanggal_antrian').notNull(),
  buyerName:      varchar('buyer_name', { length: 100 }).notNull(),
  totalPrice:     decimal('total_price', { precision: 12, scale: 2 }).notNull(),
  cashierId:      integer('cashier_id').references(() => users.id),
  createdAt:      timestamp('created_at').defaultNow().notNull(),
})

// ─── TRANSACTION DETAILS ──────────────────────────────────────────────────────
export const transactionDetails = pgTable('transaction_details', {
  id:            serial('id').primaryKey(),
  transactionId: integer('transaction_id')
    .notNull()
    .references(() => transactions.id, { onDelete: 'cascade' }),
  menuId:    integer('menu_id').notNull().references(() => menus.id),
  menuName:  varchar('menu_name', { length: 100 }).notNull(),
  quantity:  integer('quantity').notNull(),
  unitPrice: decimal('unit_price', { precision: 12, scale: 2 }).notNull(),
  subtotal:  decimal('subtotal', { precision: 12, scale: 2 }).notNull(),
})

// ─── RELATIONS ────────────────────────────────────────────────────────────────
export const usersRelations = relations(users, ({ many }) => ({
  transactions: many(transactions),
}))

export const menusRelations = relations(menus, ({ many }) => ({
  transactionDetails: many(transactionDetails),
}))

export const transactionsRelations = relations(transactions, ({ one, many }) => ({
  cashier: one(users, {
    fields: [transactions.cashierId],
    references: [users.id],
  }),
  details: many(transactionDetails),
}))

export const transactionDetailsRelations = relations(transactionDetails, ({ one }) => ({
  transaction: one(transactions, {
    fields: [transactionDetails.transactionId],
    references: [transactions.id],
  }),
  menu: one(menus, {
    fields: [transactionDetails.menuId],
    references: [menus.id],
  }),
}))

// Type exports
export type User               = typeof users.$inferSelect
export type NewUser            = typeof users.$inferInsert
export type Menu               = typeof menus.$inferSelect
export type NewMenu            = typeof menus.$inferInsert
export type Transaction        = typeof transactions.$inferSelect
export type NewTransaction     = typeof transactions.$inferInsert
export type TransactionDetail  = typeof transactionDetails.$inferSelect
export type NewTransactionDetail = typeof transactionDetails.$inferInsert
