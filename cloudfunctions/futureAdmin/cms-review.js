const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function handle(db, event, user) {
  if (user.role !== "admin" || !user.is_active) {
    return {
      ok:false,
      code:"FORBIDDEN",
      message:"仅管理员可以审核"
    };
  }

  const requestId = String(event.requestId || "");
  const decision = String(event.decision || "");
  const comment = String(event.comment || "").trim();

  if (!UUID.test(requestId)) {
    return {
      ok:false,
      code:"INVALID_ID",
      message:"申请ID无效"
    };
  }

  if (!["approve","reject"].includes(decision)) {
    return {
      ok:false,
      code:"INVALID_DECISION",
      message:"审核操作无效"
    };
  }

  if (comment.length > 2000) {
    return {
      ok:false,
      code:"INVALID_COMMENT",
      message:"审核意见过长"
    };
  }

  if (decision === "reject" && !comment) {
    return {
      ok:false,
      code:"COMMENT_REQUIRED",
      message:"请填写驳回原因"
    };
  }

  const result = await db.rpc("cms_review_change", {
    p_request_id:requestId,
    p_actor_id:user.id,
    p_decision:decision,
    p_comment:comment || null
  });

  if (result.error) {
    const message = String(result.error.message || "");

    const errors = {
      DATA_CONFLICT:"原始数据已发生变化，请重新提交申请",
      REQUEST_NOT_PENDING:"该申请已经处理",
      REQUEST_NOT_FOUND:"申请不存在",
      RECORD_NOT_FOUND:"原始记录不存在",
      SERVER_ONLY:"服务端权限验证失败",
      FORBIDDEN:"没有审核权限",
      INVALID_FIELD:"申请包含无效字段",
      PROTECTED_FIELD:"申请包含受保护字段",
      ARCHIVE_NOT_SUPPORTED:"该数据表不支持归档"
    };

    for (const [code,text] of Object.entries(errors)) {
      if (message.includes(code)) {
        return {ok:false,code,message:text};
      }
    }

    console.error("CMS review failed:",message);

    return {
      ok:false,
      code:"REVIEW_FAILED",
      message:"审核失败，正式数据未提交，请检查数据约束"
    };
  }

  let data = result.data;

  if (Array.isArray(data)) data = data[0];
  if (typeof data === "string") data = JSON.parse(data);

  if (!data?.ok) {
    return {
      ok:false,
      code:"INVALID_RESPONSE",
      message:"请刷新审核列表确认处理结果"
    };
  }

  return {
    ...data,
    message:decision === "approve"
      ? "审核通过"
      : "申请已驳回"
  };
}

module.exports = {handle};
