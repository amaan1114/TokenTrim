import { pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { reports } from './report.schema.js';

export const leads = pgTable('leads', {
  id: uuid('id').defaultRandom().primaryKey(),
  reportId: uuid('report_id')
    .notNull()
    .references(() => reports.id),
  email: varchar('email').notNull(),
  company: varchar('company'),
  role: varchar('role'),
  spendBand: varchar('spend_band').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});