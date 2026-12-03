-- Staples: things always kept on hand (salt, oil...). "out" marks a staple that has run out.
ALTER TABLE pantry ADD COLUMN staple INTEGER NOT NULL DEFAULT 0;
ALTER TABLE pantry ADD COLUMN out INTEGER NOT NULL DEFAULT 0;
