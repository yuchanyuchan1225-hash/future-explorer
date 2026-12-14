-- Future Explorer: PostgreSQL logical export
SET search_path = public, pg_catalog;

CREATE OR REPLACE FUNCTION public.cms_review_change(p_request_id uuid, p_actor_id uuid, p_decision text, p_comment text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
    v_req public.cms_change_requests%ROWTYPE;
    v_before JSONB;
    v_after JSONB;
    v_data JSONB;
    v_record_id UUID;
    v_columns TEXT;
    v_values TEXT;
    v_assignments TEXT;
    v_key TEXT;
    v_has_status BOOLEAN;
BEGIN
    
        -- SERVICE_ROLE_GUARD
        IF (
            NULLIF(
                current_setting(
                    'request.jwt.claims', true
                ), ''
            )::jsonb->>'role'
        ) IS DISTINCT FROM 'service_role' THEN
            RAISE EXCEPTION 'SERVER_ONLY';
        END IF;

        -- 1. 验证管理员
        
    IF NOT EXISTS (
        SELECT 1
        FROM public.cms_users
        WHERE id = p_actor_id
          AND role = 'admin'
          AND is_active = TRUE
    ) THEN
        RAISE EXCEPTION 'FORBIDDEN';
    END IF;

    IF p_decision IS NULL OR
       p_decision NOT IN ('approve', 'reject') THEN
        RAISE EXCEPTION 'INVALID_DECISION';
    END IF;

    -- 2. 锁定申请，防止重复审核
    SELECT *
    INTO v_req
    FROM public.cms_change_requests
    WHERE id = p_request_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'REQUEST_NOT_FOUND';
    END IF;

    IF v_req.status <> 'pending' THEN
        RAISE EXCEPTION 'REQUEST_NOT_PENDING';
    END IF;

    -- 3. 业务表白名单
    IF v_req.table_name NOT IN (
        'schools',
        'majors',
        'school_majors',
        'major_catalog_versions',
        'admission_programs',
        'admission_program_majors',
        'admission_groups',
        'admission_quotas',
        'admission_scores',
        'score_distributions',
        'careers',
        'companies',
        'major_careers',
        'employment_records',
        'salary_records',
        'data_sources'
    ) THEN
        RAISE EXCEPTION 'INVALID_TABLE';
    END IF;

    -- 4. 驳回处理
    IF p_decision = 'reject' THEN

        UPDATE public.cms_change_requests
        SET status = 'rejected',
            reviewed_by = p_actor_id,
            reviewed_at = NOW(),
            review_comment = p_comment,
            updated_at = NOW()
        WHERE id = p_request_id;

        INSERT INTO public.cms_audit_logs (
            actor_id,
            action,
            table_name,
            record_id,
            before_data,
            after_data
        )
        VALUES (
            p_actor_id,
            'reject',
            v_req.table_name,
            v_req.record_id,
            v_req.before_data,
            jsonb_build_object(
                'request_id', p_request_id,
                'comment', p_comment
            )
        );

        RETURN jsonb_build_object(
            'ok', TRUE,
            'status', 'rejected'
        );
    END IF;

    -- 5. 验证申请字段
    v_data := v_req.proposed_data;

    IF jsonb_typeof(v_data) IS DISTINCT FROM 'object' THEN
        RAISE EXCEPTION 'INVALID_DATA';
    END IF;

    FOR v_key IN
        SELECT jsonb_object_keys(v_data)
    LOOP
        IF v_key IN (
            'id',
            'status',
            'created_at',
            'updated_at',
            'imported_at'
        ) THEN
            RAISE EXCEPTION
                'PROTECTED_FIELD: %', v_key;
        END IF;

        IF NOT EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = v_req.table_name
              AND column_name = v_key
              AND is_generated = 'NEVER'
        ) THEN
            RAISE EXCEPTION
                'INVALID_FIELD: %', v_key;
        END IF;
    END LOOP;

    SELECT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = v_req.table_name
          AND column_name = 'status'
    )
    INTO v_has_status;

    -- 6. 修改前锁定正式记录并检查冲突
    IF v_req.operation IN ('update', 'archive') THEN

        EXECUTE format(
            'SELECT to_jsonb(t)
             FROM public.%I t
             WHERE id = $1
             FOR UPDATE',
            v_req.table_name
        )
        INTO v_before
        USING v_req.record_id;

        IF v_before IS NULL THEN
            RAISE EXCEPTION 'RECORD_NOT_FOUND';
        END IF;

        IF v_before IS DISTINCT FROM v_req.before_data THEN
            RAISE EXCEPTION 'DATA_CONFLICT';
        END IF;

    END IF;

    -- 7. 新增
    IF v_req.operation = 'insert' THEN

        IF v_has_status THEN
            v_data := v_data ||
                jsonb_build_object(
                    'status', 'published'
                );
        END IF;

        IF v_data = '{}'::jsonb THEN
            RAISE EXCEPTION 'EMPTY_DATA';
        END IF;

        SELECT
            string_agg(
                format('%I', k), ', ' ORDER BY k
            ),
            string_agg(
                format('x.%I', k), ', ' ORDER BY k
            )
        INTO v_columns, v_values
        FROM jsonb_object_keys(v_data) AS keys(k);

        EXECUTE format(
            'INSERT INTO public.%I AS t (%s)
             SELECT %s
             FROM jsonb_populate_record(
                 NULL::public.%I, $1
             ) AS x
             RETURNING to_jsonb(t)',
            v_req.table_name,
            v_columns,
            v_values,
            v_req.table_name
        )
        INTO v_after
        USING v_data;

    -- 8. 修改
    ELSIF v_req.operation = 'update' THEN

        IF v_has_status THEN
            v_data := v_data ||
                jsonb_build_object(
                    'status', 'published'
                );
        END IF;

        IF v_data = '{}'::jsonb THEN
            RAISE EXCEPTION 'EMPTY_DATA';
        END IF;

        SELECT string_agg(
            format('%I = x.%I', k, k),
            ', ' ORDER BY k
        )
        INTO v_assignments
        FROM jsonb_object_keys(v_data) AS keys(k);

        EXECUTE format(
            'UPDATE public.%I AS t
             SET %s
             FROM jsonb_populate_record(
                 NULL::public.%I, $1
             ) AS x
             WHERE t.id = $2
             RETURNING to_jsonb(t)',
            v_req.table_name,
            v_assignments,
            v_req.table_name
        )
        INTO v_after
        USING v_data, v_req.record_id;

    -- 9. 归档
    ELSIF v_req.operation = 'archive' THEN

        IF NOT v_has_status THEN
            RAISE EXCEPTION 'ARCHIVE_NOT_SUPPORTED';
        END IF;

        EXECUTE format(
            'UPDATE public.%I AS t
             SET status = ''archived''
             WHERE id = $1
             RETURNING to_jsonb(t)',
            v_req.table_name
        )
        INTO v_after
        USING v_req.record_id;

    ELSE
        RAISE EXCEPTION 'INVALID_OPERATION';
    END IF;

    IF v_after IS NULL THEN
        RAISE EXCEPTION 'WRITE_FAILED';
    END IF;

    v_record_id := (v_after->>'id')::UUID;

    -- 10. 写入操作日志
    INSERT INTO public.cms_audit_logs (
        actor_id,
        action,
        table_name,
        record_id,
        before_data,
        after_data
    )
    VALUES (
        p_actor_id,
        v_req.operation,
        v_req.table_name,
        v_record_id,
        v_before,
        v_after
    );

    -- 11. 更新审核状态
    UPDATE public.cms_change_requests
    SET status = 'approved',
        record_id = v_record_id,
        reviewed_by = p_actor_id,
        reviewed_at = NOW(),
        review_comment = p_comment,
        updated_at = NOW()
    WHERE id = p_request_id;

    RETURN jsonb_build_object(
        'ok', TRUE,
        'status', 'approved',
        'record_id', v_record_id
    );

END;
$function$
;

CREATE OR REPLACE FUNCTION public.cms_rpc_check()
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO 'pg_catalog', 'public'
AS $function$
    SELECT jsonb_build_object(
        'ok', TRUE,
        'jwt_role',
        NULLIF(
            current_setting(
                'request.jwt.claims', true
            ), ''
        )::jsonb->>'role',
        'db_role', current_user
    );
$function$
;

CREATE OR REPLACE FUNCTION public.set_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$function$
;
