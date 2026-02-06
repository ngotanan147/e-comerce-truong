const DEFAULT_ADMIN_LANGUAGE = "vi"
const LANGUAGE_STORAGE_KEY = "lng"

const hasExistingLanguagePreference = () => {
  if (typeof window === "undefined") {
    return false
  }

  const hasCookiePreference = document.cookie
    .split(";")
    .map((entry) => entry.trim())
    .some((entry) => entry.startsWith(`${LANGUAGE_STORAGE_KEY}=`))

  let hasLocalStoragePreference = false
  try {
    hasLocalStoragePreference = Boolean(
      window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    )
  } catch {
    hasLocalStoragePreference = false
  }

  return hasCookiePreference || hasLocalStoragePreference
}

const seedDefaultAdminLanguage = () => {
  if (typeof window === "undefined" || hasExistingLanguagePreference()) {
    return
  }

  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, DEFAULT_ADMIN_LANGUAGE)
  } catch {
    // Ignore storage failures and keep cookie seeding.
  }

  document.cookie = `${LANGUAGE_STORAGE_KEY}=${DEFAULT_ADMIN_LANGUAGE}; path=/; max-age=31536000; samesite=lax`
}

seedDefaultAdminLanguage()

export default {}
