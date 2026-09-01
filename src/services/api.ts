// =============================================================================
// EasyFile — API Endpoint Definitions (Single Source of Truth)
// =============================================================================
// All backend route paths live here. Import from this file whenever you need
// to reference an endpoint — never hard-code paths elsewhere.

const API = {
  // ---------------------------------------------------------------------------
  // Auth — Access
  // ---------------------------------------------------------------------------
  auth: {
    /** POST — email/password login */
    login: "/access/login",

    /** GET  — returns {url} to redirect the user to Google OAuth */
    googleLoginUrl: "/access/google/login",

    /**
     * POST — exchange google_id for a session token.
     *
     * The backend redirects the browser to:
     *   http://localhost:3000/auth/callback?google_id=<id>   (development)
     *   https://yourdomain.com/auth/callback?google_id=<id>  (production)
     *
     * Register EXACTLY this URI in Google Cloud Console → Authorized redirect URIs.
     * The page at /auth/callback reads ?google_id and calls this endpoint.
     */
    googleExchange: "/access/google/exchange",

    /**
     * GET — validate an existing token and return the current user's info.
     * Requires: Authorization: Token <token>
     * Response shape: { data: BackendUserData, status: "success", action_code: string }
     */
    baseInfo: "/access/base-info",

    /** POST — send OTP to begin registration */
    signupOtpSend: "/access/signup/otp/send",

    /** POST — verify OTP to complete registration */
    signupOtpVerify: "/access/signup/otp/verify",

    /** POST — send OTP for forgot password flow */
    forgetPasswordOtpSend: "/access/forget-password/otp/send",

    /** POST — verify OTP for forgot password flow and get reset_token */
    forgetPasswordOtpVerify: "/access/forget-password/otp/verify",

    /** POST — reset password with reset_token and new password */
    forgetPasswordReset: "/access/forget-password/reset",

    /** POST — logout user session */
    logout: "/access/logout",

    /** DELETE — permanently delete user account */
    deleteUser: "/access/user/delete",
  },

  // ---------------------------------------------------------------------------
  // Admin — Management
  // ---------------------------------------------------------------------------
  admin: {
    /** POST — email/password/role admin login */
    login: "/access/login",

    /** GET — paginated admin user list */
    userList: "/admin/access/user/list/",

    /** GET — user table metadata (columns, filters, sort options) */
    userListTableMeta: "/admin/access/user/list/table-meta",

    /** GET — single user detail (append uuid) */
    userDetail: "/admin/access/user/detail/",
  },

  // ---------------------------------------------------------------------------
  // Activity Logs — File Tool Usage Tracking (Admin)
  // ---------------------------------------------------------------------------
  activityLogs: {
    /** GET — paginated file tool activity log list */
    list: "/activity-logs/file-tool-activity/list/",

    /** GET — table metadata (columns, filter_data, sort_by) */
    tableMeta: "/activity-logs/file-tool-activity/list/table-meta",

    /** GET — single activity log detail (append uuid) */
    detail: "/activity-logs/file-tool-activity/detail/",
  },

  // ---------------------------------------------------------------------------
  // Tools — File Processing
  // ---------------------------------------------------------------------------
  tools: {
    /** GET+POST /filetools/compress-pdf — compress a PDF (metadata + file upload) */
    compressPdf: "/filetools/compress-pdf",

    /** POST multipart/form-data — convert Excel/CSV to PDF */
    excelToPdf: "/filetools/excel-to-pdf",

    imageToPdf: "/filetools/img-to-pdf",

    /** POST multipart/form-data — resize an image */
    resizeImage: "/filetools/resize-img",

    /** POST multipart/form-data — convert JPG → PNG */
    jpgToPng: "/api/tools/jpg-to-png",

    /** POST multipart/form-data — convert PNG → JPG */
    pngToJpg: "/api/tools/png-to-jpg",

    /** POST multipart/form-data — convert JPG → WebP */
    jpgToWebp: "/api/tools/jpg-to-webp",

    /**
     * POST multipart/form-data — universal image format converter.
     * Fields: file (image), target_ext (jpg|jpeg|png|webp|bmp|tiff|ico)
     */
    convertImage: "/filetools/convert-img",

    /**
     * POST multipart/form-data — compress image.
     * Fields: file, compression_level (low|medium|high), quality (1-95)
     */
    compressImage: "/filetools/compress-img",
  },
} as const;

export default API;
