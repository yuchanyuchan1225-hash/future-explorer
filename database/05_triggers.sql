-- Future Explorer: PostgreSQL logical export
SET search_path = public, pg_catalog;

CREATE TRIGGER admission_groups_updated_at BEFORE UPDATE ON admission_groups FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER admission_programs_updated_at BEFORE UPDATE ON admission_programs FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER admission_quotas_updated_at BEFORE UPDATE ON admission_quotas FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER admission_scores_updated_at BEFORE UPDATE ON admission_scores FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_updated_at BEFORE UPDATE ON careers FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_updated_at BEFORE UPDATE ON companies FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_updated_at BEFORE UPDATE ON data_sources FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_updated_at BEFORE UPDATE ON employment_records FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_updated_at BEFORE UPDATE ON major_careers FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER majors_updated_at BEFORE UPDATE ON majors FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_updated_at BEFORE UPDATE ON salary_records FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER school_majors_updated_at BEFORE UPDATE ON school_majors FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER schools_updated_at BEFORE UPDATE ON schools FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER score_distributions_updated_at BEFORE UPDATE ON score_distributions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
