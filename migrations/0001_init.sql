-- Kitchen Wiki members area: lists, plan, and a version counter used for cheap polling.
CREATE TABLE stores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  flat INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  qty TEXT NOT NULL DEFAULT '',
  aisle TEXT NOT NULL DEFAULT '',
  recipe TEXT,
  added_by TEXT NOT NULL,
  checked INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX items_store ON items (store_id, checked);

-- "Ricotta goes under Bakery at HEB": remembered per store.
CREATE TABLE aisle_memory (
  store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  aisle TEXT NOT NULL,
  PRIMARY KEY (store_id, key)
);

CREATE TABLE plan (
  date TEXT NOT NULL,
  slot TEXT NOT NULL,
  kind TEXT NOT NULL,
  value TEXT NOT NULL,
  PRIMARY KEY (date, slot)
);

-- Autocomplete: things you have added before.
CREATE TABLE history (
  name TEXT PRIMARY KEY,
  uses INTEGER NOT NULL DEFAULT 1,
  last_used INTEGER NOT NULL
);

CREATE TABLE meta (id INTEGER PRIMARY KEY CHECK (id = 1), version INTEGER NOT NULL DEFAULT 0);
INSERT INTO meta (id, version) VALUES (1, 0);

INSERT INTO stores (name, flat, sort) VALUES ('HEB', 0, 1), ('Amazon', 1, 2), ('Walmart', 0, 3), ('Corner store', 1, 4);
