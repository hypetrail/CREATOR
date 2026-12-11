-- Update only the current setting when it still has the previous official
-- number. Custom settings and historical reservation snapshots stay intact.
UPDATE settings SET value='5519971064271'
WHERE key='whatsapp' AND value='5519971064671';
