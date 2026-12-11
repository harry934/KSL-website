-- Editable Who We Are (about.html) content managed in the staff portal.
ALTER TABLE public.organization_settings
  ADD COLUMN IF NOT EXISTS about_page jsonb;