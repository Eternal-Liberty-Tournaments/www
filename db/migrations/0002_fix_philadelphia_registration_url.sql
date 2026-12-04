-- The convention page lives at /convention/<slug> (singular); the original seed used /conventions/<slug>/,
-- which TopDeck answers with an error.
update events
set registration_url = 'https://topdeck.gg/convention/eternal-liberty-philadelphia'
where slug = 'philadelphia-2027';
