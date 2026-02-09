import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

const fileStorageProvider = process.env.FILE_STORAGE_PROVIDER
const notificationProvider = process.env.NOTIFICATION_PROVIDER?.trim().toLowerCase()

const localFileProvider = {
  resolve: "@medusajs/file-local",
  id: "local",
  options: {
    backend_url: process.env.LOCAL_FILE_URL,
    upload_dir: process.env.LOCAL_FILE_UPLOAD_DIR,
    private_upload_dir: process.env.LOCAL_FILE_PRIVATE_UPLOAD_DIR,
  },
}

const s3FileProvider = {
  resolve: "@medusajs/file-s3",
  id: "s3",
  options: {
    file_url: process.env.S3_BASE_URL,
    access_key_id: process.env.S3_ACCESS_KEY_ID,
    secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
    region: process.env.S3_REGION,
    bucket: process.env.S3_BUCKET,
    endpoint: process.env.S3_ENDPOINT,
  },
}

const fileProvider =
  fileStorageProvider === "s3"
    ? s3FileProvider
    : fileStorageProvider === "local"
      ? localFileProvider
      : undefined

const fileModule = fileProvider
  ? {
      resolve: "@medusajs/file",
      options: {
        providers: [fileProvider],
      },
    }
  : undefined

const localNotificationProvider = {
  resolve: "@medusajs/medusa/notification-local",
  id: "local",
  options: {
    channels: ["email"],
  },
}

const sendgridNotificationProvider = {
  resolve: "@medusajs/medusa/notification-sendgrid",
  id: "sendgrid",
  options: {
    channels: ["email"],
    api_key: process.env.SENDGRID_API_KEY,
    from: process.env.SENDGRID_FROM,
  },
}

const hasSendgridConfig = Boolean(
  process.env.SENDGRID_API_KEY?.trim() && process.env.SENDGRID_FROM?.trim()
)

const resolvedNotificationProvider =
  notificationProvider === "local"
    ? localNotificationProvider
    : notificationProvider === "sendgrid"
      ? sendgridNotificationProvider
      : hasSendgridConfig
        ? sendgridNotificationProvider
        : localNotificationProvider

const notificationModule = {
  resolve: "@medusajs/medusa/notification",
  options: {
    providers: [resolvedNotificationProvider],
  },
}

const modules = [notificationModule, ...(fileModule ? [fileModule] : [])]

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET || "supersecret",
      cookieSecret: process.env.COOKIE_SECRET || "supersecret",
    }
  },
  modules,
})
