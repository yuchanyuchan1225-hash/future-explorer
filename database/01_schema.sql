-- Base table definitions only; constraints and security exported separately.
BEGIN;

CREATE TABLE public.admission_groups (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    admission_year integer NOT NULL,
    province text DEFAULT '某市'::text NOT NULL,
    admission_batch text NOT NULL,
    institution_code text,
    group_code text NOT NULL,
    group_name text,
    subject_requirements text,
    campus text,
    planned_quota integer,
    remarks text,
    source_url text,
    source_reference text,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.admission_program_majors (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    program_id uuid NOT NULL,
    major_id uuid NOT NULL,
    direction_name text,
    department text,
    relation_type text DEFAULT 'direct'::text NOT NULL,
    duration_years integer,
    remarks text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.admission_programs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    admission_year integer NOT NULL,
    program_name text NOT NULL,
    department text,
    program_type text,
    duration_text text,
    subject_requirements text,
    training_features text,
    research_directions text,
    remarks text,
    source_url text,
    source_reference text,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.admission_quotas (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    group_id uuid NOT NULL,
    program_id uuid,
    official_program_code text,
    official_program_name text NOT NULL,
    planned_quota integer,
    actual_enrollment integer,
    tuition_cny numeric(12,2),
    duration_text text,
    campus text,
    remarks text,
    source_url text,
    source_reference text,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.admission_scores (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    group_id uuid NOT NULL,
    score_type text DEFAULT '投档'::text NOT NULL,
    min_score numeric(6,2),
    max_score numeric(6,2),
    avg_score numeric(6,2),
    min_rank integer,
    rank_lower_bound integer,
    rank_upper_bound integer,
    score_display text,
    score_operator text,
    rank_method text,
    admitted_count integer,
    remarks text,
    source_url text,
    source_reference text,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    chinese_math_total integer,
    chinese_math_highest integer,
    foreign_language_score integer,
    elective_highest integer,
    elective_second integer,
    elective_lowest integer,
    bonus_score integer
);

CREATE TABLE public.careers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    english_name text,
    industry text,
    category text,
    description text,
    source_id uuid,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.cms_audit_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    actor_id uuid NOT NULL,
    action text NOT NULL,
    table_name text NOT NULL,
    record_id uuid,
    before_data jsonb,
    after_data jsonb,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.cms_change_requests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    table_name text NOT NULL,
    record_id uuid,
    operation text NOT NULL,
    before_data jsonb,
    proposed_data jsonb NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    submitted_by uuid NOT NULL,
    reviewed_by uuid,
    review_comment text,
    submitted_at timestamp with time zone,
    reviewed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.cms_users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    auth_uid text NOT NULL,
    display_name text NOT NULL,
    role text DEFAULT 'editor'::text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.companies (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    english_name text,
    short_name text,
    industry text,
    company_type text,
    headquarters_city text,
    website text,
    description text,
    source_id uuid,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.data_sources (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    publisher text,
    source_type text,
    source_url text,
    published_date date,
    accessed_date date DEFAULT CURRENT_DATE,
    reference_detail text,
    remarks text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.employment_records (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid,
    school_major_id uuid,
    career_id uuid,
    company_id uuid,
    graduation_year integer NOT NULL,
    education_level text,
    industry text,
    city text,
    destination_type text,
    employee_count integer,
    sample_count integer,
    share_pct numeric(6,3),
    source_id uuid NOT NULL,
    remarks text,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.major_careers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    major_id uuid NOT NULL,
    career_id uuid NOT NULL,
    description text,
    source_id uuid,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.major_catalog_versions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    major_id uuid NOT NULL,
    catalog_year integer NOT NULL,
    official_code text NOT NULL,
    name text NOT NULL,
    discipline_code text NOT NULL,
    category text NOT NULL,
    category_code text,
    subcategory text,
    previous_code text,
    official_notes text,
    is_special_major boolean,
    is_controlled_major boolean,
    official_raw_text text,
    source_document text,
    source_page integer,
    source_published_date date,
    source_url text,
    imported_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.majors (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    official_code text,
    english_name text,
    category text,
    subcategory text,
    education_level text DEFAULT '本科'::text,
    duration_years integer,
    degree_type text,
    description text,
    source_url text,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    catalog_year integer,
    official_notes text,
    discipline_code text,
    category_code text,
    previous_code text,
    is_special_major boolean,
    is_controlled_major boolean,
    official_raw_text text,
    source_document text,
    source_page integer,
    source_published_date date,
    imported_at timestamp with time zone
);

CREATE TABLE public.salary_records (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    major_id uuid,
    career_id uuid,
    company_id uuid,
    recruitment_type text NOT NULL,
    city text NOT NULL,
    education_level text,
    experience_min integer,
    experience_max integer,
    data_year integer NOT NULL,
    annual_salary_min_cny numeric(12,2),
    annual_salary_max_cny numeric(12,2),
    annual_salary_avg_cny numeric(12,2),
    annual_salary_median_cny numeric(12,2),
    salary_basis text DEFAULT '税前年薪'::text NOT NULL,
    statistic_type text,
    sample_count integer,
    source_id uuid NOT NULL,
    remarks text,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.school_majors (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    school_id uuid NOT NULL,
    major_id uuid NOT NULL,
    department text,
    campus text,
    program_name text,
    tuition_cny numeric(12,2),
    description text,
    source_url text,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.schools (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    official_code text,
    short_name text,
    english_name text,
    province text DEFAULT '某市'::text,
    city text DEFAULT '某市'::text,
    is_985 boolean,
    is_211 boolean,
    website text,
    logo_url text,
    description text,
    source_url text,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.score_distributions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    exam_year integer NOT NULL,
    province text DEFAULT '某市'::text NOT NULL,
    distribution_type text DEFAULT '普通高考本科'::text NOT NULL,
    score integer NOT NULL,
    score_operator text DEFAULT '='::text NOT NULL,
    candidate_count integer NOT NULL,
    cumulative_count integer NOT NULL,
    rank_lower_bound integer GENERATED ALWAYS AS (((cumulative_count - candidate_count) + 1)) STORED,
    rank_upper_bound integer GENERATED ALWAYS AS (cumulative_count) STORED,
    source_url text,
    source_reference text,
    status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);

COMMIT;
