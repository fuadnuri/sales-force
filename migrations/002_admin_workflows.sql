ALTER TABLE properties
  ADD COLUMN slug TEXT,
  ADD COLUMN meta_title_en TEXT,
  ADD COLUMN meta_title_am TEXT,
  ADD COLUMN meta_description_en TEXT,
  ADD COLUMN meta_description_am TEXT;

UPDATE properties
SET slug = lower(regexp_replace(id, '[^a-zA-Z0-9]+', '-', 'g'))
WHERE slug IS NULL;

UPDATE properties
SET meta_title_en = title,
    meta_title_am = title_am,
    meta_description_en = left(description, 300),
    meta_description_am = left(description_am, 300)
WHERE meta_title_en IS NULL;

ALTER TABLE properties
  ALTER COLUMN slug SET NOT NULL,
  ALTER COLUMN meta_title_en SET DEFAULT '',
  ALTER COLUMN meta_title_en SET NOT NULL,
  ALTER COLUMN meta_title_am SET DEFAULT '',
  ALTER COLUMN meta_title_am SET NOT NULL,
  ALTER COLUMN meta_description_en SET DEFAULT '',
  ALTER COLUMN meta_description_en SET NOT NULL,
  ALTER COLUMN meta_description_am SET DEFAULT '',
  ALTER COLUMN meta_description_am SET NOT NULL;

CREATE UNIQUE INDEX properties_slug_idx ON properties (slug);

ALTER TABLE content_blocks
  ADD COLUMN metadata JSONB NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(metadata) = 'object');

INSERT INTO content_blocks (content_key, title_en, title_am, body_en, body_am, metadata)
VALUES
  (
    'page.home',
    'Find a place that feels like home',
    'እንደ ቤት የሚሰማዎትን ቦታ ያግኙ',
    'Explore residential apartments and commercial properties listed by Temer Properties across Addis Ababa.',
    'በአዲስ አበባ የTemer Properties የዘረዘራቸውን የመኖሪያ አፓርታማና የንግድ ንብረቶችን ያስሱ።',
    '{}'::jsonb
  ),
  (
    'page.about',
    'Thoughtful guidance for your next move',
    'ለቀጣይ እርምጃዎ ጥንቃቄ የተሞላበት መመሪያ',
    'A local property team helping people make confident decisions in Addis Ababa.',
    'በአዲስ አበባ በእርጋታ የንብረት ውሳኔ እንዲያደርጉ የሚረዳ የአካባቢ ቡድን።',
    '{}'::jsonb
  ),
  (
    'company.profile',
    'Temer Properties',
    'Temer Properties',
    'Temer Properties, also known as Temer Real Estate, says it was founded in 2010 EC. The company reports completing more than 10 projects and delivering over 350 apartment units, and lists residential apartments and commercial shops for sale.',
    'Temer Properties በ2010 ዓ.ም. እንደተመሰረተ ይገልጻል። ከ10 በላይ ፕሮጀክቶችን አጠናቋል እና ከ350 በላይ አፓርታማዎችን አስረክቧል።',
    jsonb_build_object(
      'titleEn', 'Property Sales Team',
      'titleAm', 'የንብረት ሽያጭ ቡድን',
      'foundedInEC', '2010 EC',
      'completedProjects', 10,
      'deliveredUnits', 350,
      'phone', '+251 974 001 616',
      'whatsapp', '251974001616',
      'email', NULL,
      'officeAddress', 'Woldemaryam Building, Sarbet to Kera Road, Addis Ababa',
      'website', 'https://temerpropertieset.com/'
    )
  )
ON CONFLICT (content_key) DO NOTHING;
