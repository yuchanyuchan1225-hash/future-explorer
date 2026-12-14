-- Constraints (primary, unique, check, foreign keys)

ALTER TABLE public.admission_groups ADD CONSTRAINT admission_groups_pkey PRIMARY KEY (id);

ALTER TABLE public.admission_program_majors ADD CONSTRAINT admission_program_majors_pkey PRIMARY KEY (id);

ALTER TABLE public.admission_programs ADD CONSTRAINT admission_programs_pkey PRIMARY KEY (id);

ALTER TABLE public.admission_quotas ADD CONSTRAINT admission_quotas_pkey PRIMARY KEY (id);

ALTER TABLE public.admission_scores ADD CONSTRAINT admission_scores_pkey PRIMARY KEY (id);

ALTER TABLE public.careers ADD CONSTRAINT careers_pkey PRIMARY KEY (id);

ALTER TABLE public.cms_audit_logs ADD CONSTRAINT cms_audit_logs_pkey PRIMARY KEY (id);

ALTER TABLE public.cms_change_requests ADD CONSTRAINT cms_change_requests_pkey PRIMARY KEY (id);

ALTER TABLE public.cms_users ADD CONSTRAINT cms_users_pkey PRIMARY KEY (id);

ALTER TABLE public.companies ADD CONSTRAINT companies_pkey PRIMARY KEY (id);

ALTER TABLE public.data_sources ADD CONSTRAINT data_sources_pkey PRIMARY KEY (id);

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_pkey PRIMARY KEY (id);

ALTER TABLE public.major_careers ADD CONSTRAINT major_careers_pkey PRIMARY KEY (id);

ALTER TABLE public.major_catalog_versions ADD CONSTRAINT major_catalog_versions_pkey PRIMARY KEY (id);

ALTER TABLE public.majors ADD CONSTRAINT majors_pkey PRIMARY KEY (id);

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_pkey PRIMARY KEY (id);

ALTER TABLE public.school_majors ADD CONSTRAINT school_majors_pkey PRIMARY KEY (id);

ALTER TABLE public.schools ADD CONSTRAINT schools_pkey PRIMARY KEY (id);

ALTER TABLE public.score_distributions ADD CONSTRAINT score_distributions_pkey PRIMARY KEY (id);

ALTER TABLE public.admission_groups ADD CONSTRAINT admission_groups_school_id_admission_year_province_admissio_key UNIQUE (school_id, admission_year, province, admission_batch, group_code);

ALTER TABLE public.admission_programs ADD CONSTRAINT admission_programs_school_id_admission_year_program_name_key UNIQUE (school_id, admission_year, program_name);

ALTER TABLE public.admission_scores ADD CONSTRAINT admission_scores_group_id_score_type_key UNIQUE (group_id, score_type);

ALTER TABLE public.careers ADD CONSTRAINT careers_name_key UNIQUE (name);

ALTER TABLE public.cms_users ADD CONSTRAINT cms_users_auth_uid_key UNIQUE (auth_uid);

ALTER TABLE public.companies ADD CONSTRAINT companies_name_key UNIQUE (name);

ALTER TABLE public.major_careers ADD CONSTRAINT major_careers_major_id_career_id_key UNIQUE (major_id, career_id);

ALTER TABLE public.major_catalog_versions ADD CONSTRAINT major_catalog_versions_catalog_year_official_code_key UNIQUE (catalog_year, official_code);

ALTER TABLE public.majors ADD CONSTRAINT majors_official_code_key UNIQUE (official_code);

ALTER TABLE public.school_majors ADD CONSTRAINT school_majors_school_id_major_id_key UNIQUE (school_id, major_id);

ALTER TABLE public.schools ADD CONSTRAINT schools_name_key UNIQUE (name);

ALTER TABLE public.score_distributions ADD CONSTRAINT score_distributions_exam_year_province_distribution_type_sc_key UNIQUE (exam_year, province, distribution_type, score);

ALTER TABLE public.admission_groups ADD CONSTRAINT admission_groups_planned_quota_check CHECK ((planned_quota >= 0));

ALTER TABLE public.admission_groups ADD CONSTRAINT admission_groups_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.admission_programs ADD CONSTRAINT admission_programs_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.admission_quotas ADD CONSTRAINT admission_quotas_actual_enrollment_check CHECK ((actual_enrollment >= 0));

ALTER TABLE public.admission_quotas ADD CONSTRAINT admission_quotas_planned_quota_check CHECK ((planned_quota >= 0));

ALTER TABLE public.admission_quotas ADD CONSTRAINT admission_quotas_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.admission_scores ADD CONSTRAINT admission_scores_score_operator_check CHECK ((score_operator = ANY (ARRAY['='::text, '>='::text, '>'::text, '<='::text, '<'::text])));

ALTER TABLE public.admission_scores ADD CONSTRAINT admission_scores_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.careers ADD CONSTRAINT careers_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.cms_change_requests ADD CONSTRAINT cms_change_requests_operation_check CHECK ((operation = ANY (ARRAY['insert'::text, 'update'::text, 'archive'::text])));

ALTER TABLE public.cms_change_requests ADD CONSTRAINT cms_change_requests_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'pending'::text, 'approved'::text, 'rejected'::text, 'cancelled'::text])));

ALTER TABLE public.cms_users ADD CONSTRAINT cms_users_role_check CHECK ((role = ANY (ARRAY['admin'::text, 'editor'::text])));

ALTER TABLE public.companies ADD CONSTRAINT companies_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_check CHECK (((school_id IS NOT NULL) OR (school_major_id IS NOT NULL)));

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_check1 CHECK (((sample_count IS NULL) OR (employee_count IS NULL) OR (employee_count <= sample_count)));

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_employee_count_check CHECK ((employee_count >= 0));

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_sample_count_check CHECK ((sample_count > 0));

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_share_pct_check CHECK (((share_pct >= (0)::numeric) AND (share_pct <= (100)::numeric)));

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.major_careers ADD CONSTRAINT major_careers_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.majors ADD CONSTRAINT majors_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_annual_salary_avg_cny_check CHECK ((annual_salary_avg_cny >= (0)::numeric));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_annual_salary_max_cny_check CHECK ((annual_salary_max_cny >= (0)::numeric));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_annual_salary_median_cny_check CHECK ((annual_salary_median_cny >= (0)::numeric));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_annual_salary_min_cny_check CHECK ((annual_salary_min_cny >= (0)::numeric));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_check CHECK (((major_id IS NOT NULL) OR (career_id IS NOT NULL)));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_check1 CHECK (((annual_salary_min_cny IS NULL) OR (annual_salary_max_cny IS NULL) OR (annual_salary_min_cny <= annual_salary_max_cny)));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_check2 CHECK (((experience_min IS NULL) OR (experience_max IS NULL) OR (experience_min <= experience_max)));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_check3 CHECK (((annual_salary_min_cny IS NOT NULL) OR (annual_salary_max_cny IS NOT NULL) OR (annual_salary_avg_cny IS NOT NULL) OR (annual_salary_median_cny IS NOT NULL)));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_experience_max_check CHECK ((experience_max >= 0));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_experience_min_check CHECK ((experience_min >= 0));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_recruitment_type_check CHECK ((recruitment_type = ANY (ARRAY['campus'::text, 'social'::text])));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_sample_count_check CHECK ((sample_count > 0));

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.school_majors ADD CONSTRAINT school_majors_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.schools ADD CONSTRAINT schools_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.score_distributions ADD CONSTRAINT score_distributions_candidate_count_check CHECK ((candidate_count >= 0));

ALTER TABLE public.score_distributions ADD CONSTRAINT score_distributions_check CHECK ((cumulative_count >= candidate_count));

ALTER TABLE public.score_distributions ADD CONSTRAINT score_distributions_score_operator_check CHECK ((score_operator = ANY (ARRAY['='::text, '>='::text])));

ALTER TABLE public.score_distributions ADD CONSTRAINT score_distributions_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'published'::text, 'archived'::text])));

ALTER TABLE public.admission_groups ADD CONSTRAINT admission_groups_school_id_fkey FOREIGN KEY (school_id) REFERENCES schools(id);

ALTER TABLE public.admission_program_majors ADD CONSTRAINT admission_program_majors_major_id_fkey FOREIGN KEY (major_id) REFERENCES majors(id);

ALTER TABLE public.admission_program_majors ADD CONSTRAINT admission_program_majors_program_id_fkey FOREIGN KEY (program_id) REFERENCES admission_programs(id);

ALTER TABLE public.admission_programs ADD CONSTRAINT admission_programs_school_id_fkey FOREIGN KEY (school_id) REFERENCES schools(id);

ALTER TABLE public.admission_quotas ADD CONSTRAINT admission_quotas_group_id_fkey FOREIGN KEY (group_id) REFERENCES admission_groups(id);

ALTER TABLE public.admission_quotas ADD CONSTRAINT admission_quotas_program_id_fkey FOREIGN KEY (program_id) REFERENCES admission_programs(id);

ALTER TABLE public.admission_scores ADD CONSTRAINT admission_scores_group_id_fkey FOREIGN KEY (group_id) REFERENCES admission_groups(id);

ALTER TABLE public.careers ADD CONSTRAINT careers_source_id_fkey FOREIGN KEY (source_id) REFERENCES data_sources(id);

ALTER TABLE public.cms_audit_logs ADD CONSTRAINT cms_audit_logs_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES cms_users(id);

ALTER TABLE public.cms_change_requests ADD CONSTRAINT cms_change_requests_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES cms_users(id);

ALTER TABLE public.cms_change_requests ADD CONSTRAINT cms_change_requests_submitted_by_fkey FOREIGN KEY (submitted_by) REFERENCES cms_users(id);

ALTER TABLE public.companies ADD CONSTRAINT companies_source_id_fkey FOREIGN KEY (source_id) REFERENCES data_sources(id);

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_career_id_fkey FOREIGN KEY (career_id) REFERENCES careers(id);

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_company_id_fkey FOREIGN KEY (company_id) REFERENCES companies(id);

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_school_id_fkey FOREIGN KEY (school_id) REFERENCES schools(id);

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_school_major_id_fkey FOREIGN KEY (school_major_id) REFERENCES school_majors(id);

ALTER TABLE public.employment_records ADD CONSTRAINT employment_records_source_id_fkey FOREIGN KEY (source_id) REFERENCES data_sources(id);

ALTER TABLE public.major_careers ADD CONSTRAINT major_careers_career_id_fkey FOREIGN KEY (career_id) REFERENCES careers(id);

ALTER TABLE public.major_careers ADD CONSTRAINT major_careers_major_id_fkey FOREIGN KEY (major_id) REFERENCES majors(id);

ALTER TABLE public.major_careers ADD CONSTRAINT major_careers_source_id_fkey FOREIGN KEY (source_id) REFERENCES data_sources(id);

ALTER TABLE public.major_catalog_versions ADD CONSTRAINT major_catalog_versions_major_id_fkey FOREIGN KEY (major_id) REFERENCES majors(id);

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_career_id_fkey FOREIGN KEY (career_id) REFERENCES careers(id);

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_company_id_fkey FOREIGN KEY (company_id) REFERENCES companies(id);

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_major_id_fkey FOREIGN KEY (major_id) REFERENCES majors(id);

ALTER TABLE public.salary_records ADD CONSTRAINT salary_records_source_id_fkey FOREIGN KEY (source_id) REFERENCES data_sources(id);

ALTER TABLE public.school_majors ADD CONSTRAINT school_majors_major_id_fkey FOREIGN KEY (major_id) REFERENCES majors(id);

ALTER TABLE public.school_majors ADD CONSTRAINT school_majors_school_id_fkey FOREIGN KEY (school_id) REFERENCES schools(id);

-- Independent indexes

CREATE INDEX idx_ag_region_year ON public.admission_groups USING btree (province, admission_year);

CREATE INDEX idx_ag_school_year ON public.admission_groups USING btree (school_id, admission_year);

CREATE INDEX idx_apm_major ON public.admission_program_majors USING btree (major_id);

CREATE INDEX idx_apm_program ON public.admission_program_majors USING btree (program_id);

CREATE UNIQUE INDEX idx_apm_unique ON public.admission_program_majors USING btree (program_id, major_id, COALESCE(direction_name, ''::text), COALESCE(department, ''::text), relation_type);

CREATE INDEX idx_ap_school_year ON public.admission_programs USING btree (school_id, admission_year);

CREATE INDEX idx_aq_group ON public.admission_quotas USING btree (group_id);

CREATE INDEX idx_aq_program ON public.admission_quotas USING btree (program_id);

CREATE UNIQUE INDEX idx_aq_unique ON public.admission_quotas USING btree (group_id, COALESCE(official_program_code, ''::text), official_program_name);

CREATE INDEX idx_cms_audit_record ON public.cms_audit_logs USING btree (table_name, record_id, created_at DESC);

CREATE INDEX idx_cms_changes_record ON public.cms_change_requests USING btree (table_name, record_id);

CREATE INDEX idx_cms_changes_status ON public.cms_change_requests USING btree (status, created_at DESC);

CREATE INDEX idx_cms_changes_user ON public.cms_change_requests USING btree (submitted_by);

CREATE INDEX idx_employment_school ON public.employment_records USING btree (school_id, graduation_year);

CREATE INDEX idx_employment_school_major ON public.employment_records USING btree (school_major_id, graduation_year);

CREATE INDEX idx_catalog_major ON public.major_catalog_versions USING btree (major_id);

CREATE INDEX idx_salary_career ON public.salary_records USING btree (career_id, recruitment_type, city, data_year);

CREATE INDEX idx_salary_major ON public.salary_records USING btree (major_id, recruitment_type, city, data_year);

CREATE INDEX idx_school_majors_major ON public.school_majors USING btree (major_id);

CREATE INDEX idx_sd_year_province ON public.score_distributions USING btree (exam_year, province, score DESC);
