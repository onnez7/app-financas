import {
  pgTable,
  uuid,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  jsonb,
  numeric,
} from "drizzle-orm/pg-core";

// Tabela: users
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", {
    length: 50,
  }).notNull(), // owner, designer, dev, editor, social, copy, suporte, financeiro, cliente
  avatarUrl: text("avatar_url"),
  phone: varchar("phone", { length: 50 }),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: false }).defaultNow(),
});

// Tabela: projects
export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  clientId: uuid("client_id")
    .notNull()
    .references(() => users.id),
  type: varchar("type", { length: 50 }).notNull(), // ecommerce, youtube_video, reels, landing_page, social_content, copywriting
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 50 }).notNull(), // new, in_progress, waiting_client, revision_requested, completed, cancelled
  deadline: timestamp("deadline", { withTimezone: false }),
  briefingToken: varchar("briefing_token", { length: 255 }).unique(),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: false }).defaultNow(),
});

// Tabela: project_steps
export const projectSteps = pgTable("project_steps", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id),
  name: varchar("name", { length: 255 }).notNull(),
  order: integer("order").notNull(),
  assignedUserId: uuid("assigned_user_id").references(() => users.id),
  status: varchar("status", { length: 50 }).notNull(), // pending, doing, done
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: false }).defaultNow(),
});

// Tabela: tasks
export const tasks = pgTable("tasks", {
  id: uuid("id").primaryKey().defaultRandom(),
  stepId: uuid("step_id")
    .notNull()
    .references(() => projectSteps.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  assignedUserId: uuid("assigned_user_id").references(() => users.id),
  status: varchar("status", { length: 50 }).notNull(), // pending, doing, done
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: false }).defaultNow(),
});

// Tabela: briefings
export const briefings = pgTable("briefings", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id),
  type: varchar("type", { length: 50 }).notNull(),
  token: varchar("token", { length: 255 }).unique().notNull(),
  data: jsonb("data").notNull(),
  status: varchar("status", { length: 50 }).default("pending"), // pending, completed
  submittedAt: timestamp("submitted_at", { withTimezone: false }),
  approved: boolean("approved").default(false),
  approvedAt: timestamp("approved_at", { withTimezone: false }),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: false }).defaultNow(),
});

// Tabela: comments
export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow(),
});

// Tabela: files
export const files = pgTable("files", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  fileUrl: text("file_url").notNull(),
  fileType: varchar("file_type", { length: 100 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow(),
});

// Tabela: notifications
export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  projectId: uuid("project_id").references(() => projects.id),
  type: varchar("type", { length: 50 }).notNull(),
  message: text("message").notNull(),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow(),
});

// Tabela: financial_records
export const financialRecords = pgTable("financial_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(), // revenue, cost
  description: text("description"),
  paid: boolean("paid").default(false),
  paymentGatewayId: varchar("payment_gateway_id", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow(),
});

