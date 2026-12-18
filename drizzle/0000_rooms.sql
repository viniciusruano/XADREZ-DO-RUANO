CREATE TABLE rooms (
 code TEXT PRIMARY KEY,
 host TEXT NOT NULL,
 guest TEXT,
 revision INTEGER NOT NULL DEFAULT 0,
 expires INTEGER NOT NULL,
 game TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX rooms_expiry ON rooms(expires);
