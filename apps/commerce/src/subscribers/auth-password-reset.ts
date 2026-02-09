import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

type PasswordResetEventData = {
  entity_id?: string
  actor_type?: string
  token?: string
  metadata?: Record<string, unknown>
}

const DEFAULT_RESET_PATH = "/auth/reset-password"
const PASSWORD_RESET_EVENT = "auth.password_reset"

function getStoreOriginFromCors() {
  const [firstOrigin] = (process.env.STORE_CORS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)

  return firstOrigin ?? null
}

function normalizeBaseResetUrl(candidate: string) {
  const trimmed = candidate.trim()
  if (!trimmed) {
    return null
  }

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed
  }

  if (!trimmed.startsWith("/")) {
    return null
  }

  const storeOrigin = getStoreOriginFromCors()
  if (!storeOrigin) {
    return null
  }

  return `${storeOrigin.replace(/\/+$/, "")}${trimmed}`
}

function resolveResetUrl(data: PasswordResetEventData) {
  const token = data.token?.trim()
  if (!token) {
    return null
  }

  const metadataResetUrl =
    typeof data.metadata?.reset_url === "string"
      ? data.metadata.reset_url
      : null

  const configuredResetUrl = process.env.STORE_PASSWORD_RESET_URL
  const storeOrigin = getStoreOriginFromCors()
  const fallbackResetUrl = storeOrigin
    ? `${storeOrigin.replace(/\/+$/, "")}${DEFAULT_RESET_PATH}`
    : null

  const baseResetUrl = [
    metadataResetUrl,
    configuredResetUrl,
    fallbackResetUrl,
  ]
    .map((candidate) => (candidate ? normalizeBaseResetUrl(candidate) : null))
    .find(Boolean)

  if (!baseResetUrl) {
    return null
  }

  const tokenizedResetUrl = baseResetUrl.includes("{{token}}")
    ? baseResetUrl.replace(/{{token}}/g, encodeURIComponent(token))
    : baseResetUrl

  try {
    const url = new URL(tokenizedResetUrl)
    if (!url.pathname || url.pathname === "/") {
      url.pathname = DEFAULT_RESET_PATH
    }
    url.searchParams.set("token", token)
    return url.toString()
  } catch {
    return null
  }
}

export default async function authPasswordResetHandler({
  event: { data },
  container,
}: SubscriberArgs<PasswordResetEventData>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const notificationModuleService = container.resolve(Modules.NOTIFICATION)

  const recipient = data?.entity_id?.trim()
  if (!recipient) {
    logger.warn(
      `[${PASSWORD_RESET_EVENT}] Missing recipient identifier in event payload.`
    )
    return
  }

  const resetUrl = resolveResetUrl(data)
  if (!resetUrl) {
    logger.warn(
      `[${PASSWORD_RESET_EVENT}] Missing/invalid reset URL. Provide metadata.reset_url or STORE_PASSWORD_RESET_URL.`
    )
    return
  }

  try {
    await notificationModuleService.createNotifications({
      to: recipient,
      channel: "email",
      trigger_type: PASSWORD_RESET_EVENT,
      resource_type: data.actor_type ?? "customer",
      resource_id: recipient,
      data: {
        reset_url: resetUrl,
      },
      content: {
        subject: "Reset your password",
        text: `We received a request to reset your password. Use this link to continue: ${resetUrl}`,
        html: `<p>We received a request to reset your password.</p><p><a href="${resetUrl}">Reset password</a></p>`,
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    logger.error(
      `[${PASSWORD_RESET_EVENT}] Failed to dispatch reset email to ${recipient}: ${errorMessage}`
    )
  }
}

export const config: SubscriberConfig = {
  event: PASSWORD_RESET_EVENT,
  context: {
    subscriberId: "auth-password-reset-handler",
  },
}
