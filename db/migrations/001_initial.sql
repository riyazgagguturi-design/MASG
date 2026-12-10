CREATE TABLE job_openings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  location text NOT NULL,
  employment_type text NOT NULL,
  description text NOT NULL,
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz
);

CREATE TABLE contact_inquiries (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  organization text,
  subject text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX contact_inquiries_email_date_idx ON contact_inquiries (email, created_at DESC);

CREATE TABLE job_applications (
  id uuid PRIMARY KEY,
  opening_id uuid REFERENCES job_openings(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text NOT NULL,
  profile_url text,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX job_applications_email_date_idx ON job_applications (email, created_at DESC);

CREATE TABLE mail_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid UNIQUE REFERENCES contact_inquiries(id) ON DELETE CASCADE,
  application_id uuid UNIQUE REFERENCES job_applications(id) ON DELETE CASCADE,
  attempts integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  CHECK ((contact_id IS NOT NULL) <> (application_id IS NOT NULL))
);
CREATE INDEX mail_notifications_pending_idx ON mail_notifications (next_attempt_at) WHERE sent_at IS NULL;
