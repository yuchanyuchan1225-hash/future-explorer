-- Future Explorer: PostgreSQL logical export
SET search_path = public, pg_catalog;

CREATE VIEW public.cms_field_schema WITH (security_invoker=true) AS  SELECT table_name::text AS table_name,
    column_name::text AS column_name,
    ordinal_position,
    data_type::text AS data_type,
    is_nullable::text AS is_nullable,
    column_default::text AS column_default,
    is_generated::text AS is_generated,
    character_maximum_length,
    numeric_precision,
    numeric_scale
   FROM information_schema.columns
  WHERE table_schema::name = 'public'::name AND (table_name::name = ANY (ARRAY['schools'::name, 'majors'::name, 'school_majors'::name, 'major_catalog_versions'::name, 'admission_programs'::name, 'admission_program_majors'::name, 'admission_groups'::name, 'admission_quotas'::name, 'admission_scores'::name, 'score_distributions'::name, 'careers'::name, 'companies'::name, 'major_careers'::name, 'employment_records'::name, 'salary_records'::name, 'data_sources'::name]));
