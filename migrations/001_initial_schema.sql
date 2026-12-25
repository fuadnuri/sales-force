CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role = 'admin'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX users_single_admin_idx ON users (role) WHERE role = 'admin';

CREATE TABLE properties (
  id TEXT PRIMARY KEY,
  reference_number TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  title_am TEXT NOT NULL,
  description TEXT NOT NULL,
  description_am TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('sale', 'rent')),
  type TEXT NOT NULL CHECK (type IN ('apartment', 'house', 'villa', 'commercial', 'land')),
  status TEXT NOT NULL CHECK (status IN ('available', 'negotiation', 'reserved', 'sold', 'rented', 'unavailable')),
  price_etb BIGINT CHECK (price_etb IS NULL OR price_etb >= 0),
  price_per_sqm_etb BIGINT CHECK (price_per_sqm_etb IS NULL OR price_per_sqm_etb >= 0),
  price_range_min_etb BIGINT CHECK (price_range_min_etb IS NULL OR price_range_min_etb >= 0),
  price_range_max_etb BIGINT CHECK (price_range_max_etb IS NULL OR price_range_max_etb >= 0),
  city TEXT NOT NULL,
  sub_city TEXT,
  neighborhood TEXT NOT NULL,
  size_sqm NUMERIC(12, 2) CHECK (size_sqm IS NULL OR size_sqm >= 0),
  bedrooms INTEGER NOT NULL DEFAULT 0 CHECK (bedrooms >= 0),
  bathrooms INTEGER NOT NULL DEFAULT 0 CHECK (bathrooms >= 0),
  source_area_label TEXT,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(amenities) = 'array'),
  amenities_am JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(amenities_am) = 'array'),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  source_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT property_price_range_order CHECK (
    price_range_min_etb IS NULL OR price_range_max_etb IS NULL OR price_range_min_etb <= price_range_max_etb
  )
);
CREATE INDEX properties_public_order_idx ON properties (featured DESC, published_at DESC NULLS LAST);
CREATE INDEX properties_location_idx ON properties (city, sub_city, neighborhood);
CREATE INDEX properties_category_type_idx ON properties (category, type, status);

CREATE TABLE property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id TEXT NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  alt_text_am TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0 CHECK (position >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (property_id, position)
);

CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind TEXT NOT NULL CHECK (kind IN ('general', 'viewing')),
  subject TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  property_id TEXT REFERENCES properties(id) ON DELETE SET NULL,
  property_title TEXT NOT NULL,
  reference_number TEXT NOT NULL,
  preferred_contact TEXT NOT NULL CHECK (preferred_contact IN ('phone_call', 'whatsapp', 'email')),
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new_inquiry' CHECK (
    status IN (
      'new_inquiry',
      'contacted',
      'interested',
      'viewing_scheduled',
      'viewing_completed',
      'negotiation',
      'successfully_sold_rented',
      'follow_up_required',
      'not_interested'
    )
  ),
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX leads_status_created_idx ON leads (status, created_at DESC);
CREATE INDEX leads_property_idx ON leads (property_id);

CREATE TABLE lead_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  note TEXT NOT NULL CHECK (length(note) BETWEEN 1 AND 5000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX lead_notes_chronology_idx ON lead_notes (lead_id, created_at);

CREATE TABLE follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  assigned_to UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  note TEXT NOT NULL CHECK (length(note) BETWEEN 1 AND 2000),
  due_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX follow_ups_due_idx ON follow_ups (assigned_to, due_at) WHERE completed_at IS NULL AND cancelled_at IS NULL;

CREATE TABLE listing_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id TEXT REFERENCES properties(id) ON DELETE SET NULL,
  property_title TEXT NOT NULL,
  reference_number TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  issue TEXT NOT NULL,
  details TEXT NOT NULL CHECK (length(details) BETWEEN 10 AND 5000),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'under_review', 'resolved', 'dismissed')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX listing_reports_status_created_idx ON listing_reports (status, created_at DESC);

CREATE TABLE analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL,
  property_id TEXT REFERENCES properties(id) ON DELETE SET NULL,
  path TEXT NOT NULL,
  event_data JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(event_data) = 'object'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX analytics_events_name_created_idx ON analytics_events (event_name, created_at DESC);
CREATE INDEX analytics_events_property_created_idx ON analytics_events (property_id, created_at DESC);

CREATE TABLE content_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_key TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL DEFAULT '',
  title_am TEXT NOT NULL DEFAULT '',
  body_en TEXT NOT NULL DEFAULT '',
  body_am TEXT NOT NULL DEFAULT '',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID REFERENCES users(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (
    notification_type IN ('new_lead', 'new_listing_report', 'follow_up_due', 'system')
  ),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX notifications_unread_idx ON notifications (recipient_id, created_at DESC) WHERE read_at IS NULL;

CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX admin_sessions_expiry_idx ON admin_sessions (expires_at);

CREATE TABLE admin_login_attempts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email_hash TEXT NOT NULL,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX admin_login_attempts_window_idx ON admin_login_attempts (email_hash, attempted_at DESC);
