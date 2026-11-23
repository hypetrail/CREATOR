-- Append new T1 views without replacing the cover or custom photos.
-- Reservations retain their accepted snapshots. Keep the ten-photo limit.
UPDATE rental_models SET photos = json_insert(photos, '$[#]', '/fleet/t1/lateral-esquerda.png')
WHERE id = 't1' AND json_array_length(photos) < 10
  AND NOT EXISTS (SELECT 1 FROM json_each(rental_models.photos) WHERE value = '/fleet/t1/lateral-esquerda.png');

UPDATE rental_models SET photos = json_insert(photos, '$[#]', '/fleet/t1/lateral-direita.png')
WHERE id = 't1' AND json_array_length(photos) < 10
  AND NOT EXISTS (SELECT 1 FROM json_each(rental_models.photos) WHERE value = '/fleet/t1/lateral-direita.png');

UPDATE rental_models SET photos = json_insert(photos, '$[#]', '/fleet/t1/frente.png')
WHERE id = 't1' AND json_array_length(photos) < 10
  AND NOT EXISTS (SELECT 1 FROM json_each(rental_models.photos) WHERE value = '/fleet/t1/frente.png');

UPDATE rental_models SET photos = json_insert(photos, '$[#]', '/fleet/t1/traseira.png')
WHERE id = 't1' AND json_array_length(photos) < 10
  AND NOT EXISTS (SELECT 1 FROM json_each(rental_models.photos) WHERE value = '/fleet/t1/traseira.png');

