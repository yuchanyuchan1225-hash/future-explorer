const cmsReview = require("./cms-review");
const cmsWrite = require("./cms-write");
const cmsRead = require("./cms-read");

const cloudbase = require("@cloudbase/node-sdk");

const app = cloudbase.init({
    env: "YOUR_CLOUDBASE_ENV_ID"
});

const db = app.rdb();

exports.main = async (event = {}) => {
    let stage = "INIT";
    try {
        stage = "AUTH_GET_USER";
        const identity = await app.auth().getUserInfo();
        const uid = identity?.uid;

        if (!uid) {
            return {
                ok: false,
                code: "UNAUTHENTICATED",
                message: "请先登录"
            };
        }

        stage = "DB_QUERY";
        const result = await db.from("cms_users")
            .select("id,auth_uid,display_name,role,is_active")
            .eq("auth_uid", String(uid))
            .eq("is_active", true)
            .limit(1);

        if (result.error) {
            throw new Error("Permission lookup failed");
        }

        const user = result.data?.[0];

        if (!user) {
            return {
                ok: false,
                code: "FORBIDDEN",
                message: "没有CMS访问权限"
            };
        }

        if (["dashboard","list"].includes(event.action)) {
    return await cmsRead.handle(db,event,user);
  }

  if (["schema","options","submitChange"].includes(event.action)) {
    return await cmsWrite.handle(db,event,user);
  }

  
  
  if (event.action === "reviewChange") {
    return await cmsReview.handle(db,event,user);
  }

  switch (event.action)
 {
            case "me":
                return {
                    ok: true,
                    version: "0.7.2",
                    user: {
                        id: user.id,
                        displayName: user.display_name,
                        role: user.role
                    }
                };

            default:
                return {
                    ok: false,
                    code: "UNKNOWN_ACTION"
                };
        }

    } catch (error) {
        console.error("CMS:", error.message);

        return {
            ok: false,
            code: "SERVER_ERROR",
                stage: stage,
                errorType: error.name || "Error",
            message: "服务暂时不可用"
        };
    }
};
