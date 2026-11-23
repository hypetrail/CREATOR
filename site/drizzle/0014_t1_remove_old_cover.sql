-- Remove the former cover from the current T1 gallery only. Preserve the
-- order of the remaining photos and all historical reservation snapshots.
UPDATE rental_models SET photos = (
  SELECT json_group_array(value) FROM (
    SELECT value FROM json_each(rental_models.photos)
    WHERE value <> '/fleet/t1/manual.png'
    ORDER BY CAST(key AS INTEGER)
  )
)
WHERE id = 't1';
