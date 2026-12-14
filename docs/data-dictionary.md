# Data Dictionary

[Database Architecture](database.md)

Generated from PostgreSQL schema and constraints.

## Education Master Data

### schools

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `name` | text | Yes | - | - |
| `official_code` | text | No | - | - |
| `short_name` | text | No | - | - |
| `english_name` | text | No | - | - |
| `province` | text | No | - | - |
| `city` | text | No | - | - |
| `is_985` | boolean | No | - | - |
| `is_211` | boolean | No | - | - |
| `website` | text | No | - | - |
| `logo_url` | text | No | - | - |
| `description` | text | No | - | - |
| `source_url` | text | No | - | - |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | Yes | - | - |
| `updated_at` | timestamp with time zone | Yes | - | - |

### majors

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `name` | text | Yes | - | - |
| `official_code` | text | No | - | - |
| `english_name` | text | No | - | - |
| `category` | text | No | - | - |
| `subcategory` | text | No | - | - |
| `education_level` | text | No | - | - |
| `duration_years` | integer | No | - | - |
| `degree_type` | text | No | - | - |
| `description` | text | No | - | - |
| `source_url` | text | No | - | - |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | Yes | - | - |
| `updated_at` | timestamp with time zone | Yes | - | - |
| `catalog_year` | integer | No | - | - |
| `official_notes` | text | No | - | - |
| `discipline_code` | text | No | - | - |
| `category_code` | text | No | - | - |
| `previous_code` | text | No | - | - |
| `is_special_major` | boolean | No | - | - |
| `is_controlled_major` | boolean | No | - | - |
| `official_raw_text` | text | No | - | - |
| `source_document` | text | No | - | - |
| `source_page` | integer | No | - | - |
| `source_published_date` | date | No | - | - |
| `imported_at` | timestamp with time zone | No | - | - |

### major_catalog_versions

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `major_id` | uuid | Yes | FK | majors.id |
| `catalog_year` | integer | Yes | - | - |
| `official_code` | text | Yes | - | - |
| `name` | text | Yes | - | - |
| `discipline_code` | text | Yes | - | - |
| `category` | text | Yes | - | - |
| `category_code` | text | No | - | - |
| `subcategory` | text | No | - | - |
| `previous_code` | text | No | - | - |
| `official_notes` | text | No | - | - |
| `is_special_major` | boolean | No | - | - |
| `is_controlled_major` | boolean | No | - | - |
| `official_raw_text` | text | No | - | - |
| `source_document` | text | No | - | - |
| `source_page` | integer | No | - | - |
| `source_published_date` | date | No | - | - |
| `source_url` | text | No | - | - |
| `imported_at` | timestamp with time zone | No | - | - |

### school_majors

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `school_id` | uuid | Yes | FK | schools.id |
| `major_id` | uuid | Yes | FK | majors.id |
| `department` | text | No | - | - |
| `campus` | text | No | - | - |
| `program_name` | text | No | - | - |
| `tuition_cny` | numeric(12,2) | No | - | - |
| `description` | text | No | - | - |
| `source_url` | text | No | - | - |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | Yes | - | - |
| `updated_at` | timestamp with time zone | Yes | - | - |

## Admission Analytics

### admission_programs

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `school_id` | uuid | Yes | FK | schools.id |
| `admission_year` | integer | Yes | - | - |
| `program_name` | text | Yes | - | - |
| `department` | text | No | - | - |
| `program_type` | text | No | - | - |
| `duration_text` | text | No | - | - |
| `subject_requirements` | text | No | - | - |
| `training_features` | text | No | - | - |
| `research_directions` | text | No | - | - |
| `remarks` | text | No | - | - |
| `source_url` | text | No | - | - |
| `source_reference` | text | No | - | - |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | Yes | - | - |
| `updated_at` | timestamp with time zone | Yes | - | - |

### admission_program_majors

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `program_id` | uuid | Yes | FK | admission_programs.id |
| `major_id` | uuid | Yes | FK | majors.id |
| `direction_name` | text | No | - | - |
| `department` | text | No | - | - |
| `relation_type` | text | Yes | - | - |
| `duration_years` | integer | No | - | - |
| `remarks` | text | No | - | - |
| `created_at` | timestamp with time zone | Yes | - | - |

### admission_groups

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `school_id` | uuid | Yes | FK | schools.id |
| `admission_year` | integer | Yes | - | - |
| `province` | text | Yes | - | - |
| `admission_batch` | text | Yes | - | - |
| `institution_code` | text | No | - | - |
| `group_code` | text | Yes | - | - |
| `group_name` | text | No | - | - |
| `subject_requirements` | text | No | - | - |
| `campus` | text | No | - | - |
| `planned_quota` | integer | No | - | - |
| `remarks` | text | No | - | - |
| `source_url` | text | No | - | - |
| `source_reference` | text | No | - | - |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | Yes | - | - |
| `updated_at` | timestamp with time zone | Yes | - | - |

### admission_quotas

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `group_id` | uuid | Yes | FK | admission_groups.id |
| `program_id` | uuid | No | FK | admission_programs.id |
| `official_program_code` | text | No | - | - |
| `official_program_name` | text | Yes | - | - |
| `planned_quota` | integer | No | - | - |
| `actual_enrollment` | integer | No | - | - |
| `tuition_cny` | numeric(12,2) | No | - | - |
| `duration_text` | text | No | - | - |
| `campus` | text | No | - | - |
| `remarks` | text | No | - | - |
| `source_url` | text | No | - | - |
| `source_reference` | text | No | - | - |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | Yes | - | - |
| `updated_at` | timestamp with time zone | Yes | - | - |

### admission_scores

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `group_id` | uuid | Yes | FK | admission_groups.id |
| `score_type` | text | Yes | - | - |
| `min_score` | numeric(6,2) | No | - | - |
| `max_score` | numeric(6,2) | No | - | - |
| `avg_score` | numeric(6,2) | No | - | - |
| `min_rank` | integer | No | - | - |
| `rank_lower_bound` | integer | No | - | - |
| `rank_upper_bound` | integer | No | - | - |
| `score_display` | text | No | - | - |
| `score_operator` | text | No | - | - |
| `rank_method` | text | No | - | - |
| `admitted_count` | integer | No | - | - |
| `remarks` | text | No | - | - |
| `source_url` | text | No | - | - |
| `source_reference` | text | No | - | - |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | Yes | - | - |
| `updated_at` | timestamp with time zone | Yes | - | - |
| `chinese_math_total` | integer | No | - | - |
| `chinese_math_highest` | integer | No | - | - |
| `foreign_language_score` | integer | No | - | - |
| `elective_highest` | integer | No | - | - |
| `elective_second` | integer | No | - | - |
| `elective_lowest` | integer | No | - | - |
| `bonus_score` | integer | No | - | - |

### score_distributions

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `exam_year` | integer | Yes | - | - |
| `province` | text | Yes | - | - |
| `distribution_type` | text | Yes | - | - |
| `score` | integer | Yes | - | - |
| `score_operator` | text | Yes | - | - |
| `candidate_count` | integer | Yes | - | - |
| `cumulative_count` | integer | Yes | - | - |
| `rank_lower_bound` | integer | No | - | - |
| `rank_upper_bound` | integer | No | - | - |
| `source_url` | text | No | - | - |
| `source_reference` | text | No | - | - |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | Yes | - | - |
| `updated_at` | timestamp with time zone | Yes | - | - |

## Career and Labor Market

### careers

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `name` | text | Yes | - | - |
| `english_name` | text | No | - | - |
| `industry` | text | No | - | - |
| `category` | text | No | - | - |
| `description` | text | No | - | - |
| `source_id` | uuid | No | FK | data_sources.id |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | No | - | - |
| `updated_at` | timestamp with time zone | No | - | - |

### companies

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `name` | text | Yes | - | - |
| `english_name` | text | No | - | - |
| `short_name` | text | No | - | - |
| `industry` | text | No | - | - |
| `company_type` | text | No | - | - |
| `headquarters_city` | text | No | - | - |
| `website` | text | No | - | - |
| `description` | text | No | - | - |
| `source_id` | uuid | No | FK | data_sources.id |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | No | - | - |
| `updated_at` | timestamp with time zone | No | - | - |

### major_careers

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `major_id` | uuid | Yes | FK | majors.id |
| `career_id` | uuid | Yes | FK | careers.id |
| `description` | text | No | - | - |
| `source_id` | uuid | No | FK | data_sources.id |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | No | - | - |
| `updated_at` | timestamp with time zone | No | - | - |

### employment_records

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `school_id` | uuid | No | FK | schools.id |
| `school_major_id` | uuid | No | FK | school_majors.id |
| `career_id` | uuid | No | FK | careers.id |
| `company_id` | uuid | No | FK | companies.id |
| `graduation_year` | integer | Yes | - | - |
| `education_level` | text | No | - | - |
| `industry` | text | No | - | - |
| `city` | text | No | - | - |
| `destination_type` | text | No | - | - |
| `employee_count` | integer | No | - | - |
| `sample_count` | integer | No | - | - |
| `share_pct` | numeric(6,3) | No | - | - |
| `source_id` | uuid | Yes | FK | data_sources.id |
| `remarks` | text | No | - | - |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | No | - | - |
| `updated_at` | timestamp with time zone | No | - | - |

### salary_records

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `major_id` | uuid | No | FK | majors.id |
| `career_id` | uuid | No | FK | careers.id |
| `company_id` | uuid | No | FK | companies.id |
| `recruitment_type` | text | Yes | - | - |
| `city` | text | Yes | - | - |
| `education_level` | text | No | - | - |
| `experience_min` | integer | No | - | - |
| `experience_max` | integer | No | - | - |
| `data_year` | integer | Yes | - | - |
| `annual_salary_min_cny` | numeric(12,2) | No | - | - |
| `annual_salary_max_cny` | numeric(12,2) | No | - | - |
| `annual_salary_avg_cny` | numeric(12,2) | No | - | - |
| `annual_salary_median_cny` | numeric(12,2) | No | - | - |
| `salary_basis` | text | Yes | - | - |
| `statistic_type` | text | No | - | - |
| `sample_count` | integer | No | - | - |
| `source_id` | uuid | Yes | FK | data_sources.id |
| `remarks` | text | No | - | - |
| `status` | text | Yes | - | - |
| `created_at` | timestamp with time zone | No | - | - |
| `updated_at` | timestamp with time zone | No | - | - |

## Source Management

### data_sources

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `title` | text | Yes | - | - |
| `publisher` | text | No | - | - |
| `source_type` | text | No | - | - |
| `source_url` | text | No | - | - |
| `published_date` | date | No | - | - |
| `accessed_date` | date | No | - | - |
| `reference_detail` | text | No | - | - |
| `remarks` | text | No | - | - |
| `created_at` | timestamp with time zone | No | - | - |
| `updated_at` | timestamp with time zone | No | - | - |

## CMS and Data Governance

### cms_users

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `auth_uid` | text | Yes | - | - |
| `display_name` | text | Yes | - | - |
| `role` | text | Yes | - | - |
| `is_active` | boolean | Yes | - | - |
| `created_at` | timestamp with time zone | No | - | - |
| `updated_at` | timestamp with time zone | No | - | - |

### cms_change_requests

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `table_name` | text | Yes | - | - |
| `record_id` | uuid | No | - | - |
| `operation` | text | Yes | - | - |
| `before_data` | jsonb | No | - | - |
| `proposed_data` | jsonb | Yes | - | - |
| `status` | text | Yes | - | - |
| `submitted_by` | uuid | Yes | FK | cms_users.id |
| `reviewed_by` | uuid | No | FK | cms_users.id |
| `review_comment` | text | No | - | - |
| `submitted_at` | timestamp with time zone | No | - | - |
| `reviewed_at` | timestamp with time zone | No | - | - |
| `created_at` | timestamp with time zone | Yes | - | - |
| `updated_at` | timestamp with time zone | Yes | - | - |

### cms_audit_logs

| Field | Type | Required | Key | Reference |
|---|---|---|---|---|
| `id` | uuid | Yes | PK | - |
| `actor_id` | uuid | Yes | FK | cms_users.id |
| `action` | text | Yes | - | - |
| `table_name` | text | Yes | - | - |
| `record_id` | uuid | No | - | - |
| `before_data` | jsonb | No | - | - |
| `after_data` | jsonb | No | - | - |
| `created_at` | timestamp with time zone | No | - | - |
