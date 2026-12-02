-- Optional short note on a list item, like "the blue one" or "2 packs only".
ALTER TABLE items ADD COLUMN note TEXT NOT NULL DEFAULT '';
