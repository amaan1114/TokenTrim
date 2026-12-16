import {
  jsonb,
  numeric,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const reports = pgTable('reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  publicId: varchar('public_id').notNull().unique(),
  status: varchar('status', { length: 20 })
    .notNull()
    .default('pending'),
  inputMode: varchar('input_mode', { length: 32 }).notNull(),
  workloads: jsonb('workloads').notNull(),
  results: jsonb('results'),
  assumptions: jsonb('assumptions'),
  currentMonthlyCost: numeric('current_monthly_cost'),
  optimizedMonthlyCost: numeric('optimized_monthly_cost'),
  monthlySavings: numeric('monthly_savings'),
  annualSavings: numeric('annual_savings'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at')
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});
