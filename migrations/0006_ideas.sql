-- Meal ideas: meals being considered this week. assigned_date is set once an idea is dropped onto a day.
CREATE TABLE ideas (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  value TEXT NOT NULL,
  slot TEXT NOT NULL DEFAULT 'Dinner',
  assigned_date TEXT,
  created_at INTEGER NOT NULL
);
