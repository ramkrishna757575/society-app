-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'MEMBER',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "society_id" TEXT,
    "flat_id" TEXT,
    CONSTRAINT "users_society_id_fkey" FOREIGN KEY ("society_id") REFERENCES "societies" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "users_flat_id_fkey" FOREIGN KEY ("flat_id") REFERENCES "flats" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_users" ("created_at", "email", "flat_id", "id", "is_active", "name", "password_hash", "phone", "role", "society_id", "updated_at") SELECT "created_at", "email", "flat_id", "id", "is_active", "name", "password_hash", "phone", "role", "society_id", "updated_at" FROM "users";
DROP TABLE "users";
ALTER TABLE "new_users" RENAME TO "users";
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "users_flat_id_key" ON "users"("flat_id");
CREATE INDEX "users_society_id_idx" ON "users"("society_id");
CREATE INDEX "users_flat_id_idx" ON "users"("flat_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
