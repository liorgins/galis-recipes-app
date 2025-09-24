import { I18n } from "i18n-js"
import { I18nManager } from "react-native"

// Import translations
import he from "./translations/he.json"

const i18n = new I18n({
  he,
})

// Set the locale to Hebrew by default
i18n.locale = "he"

// When a value is missing from a language it'll fall back to Hebrew
i18n.enableFallback = true
i18n.defaultLocale = "he"

// Initialize RTL for Hebrew
export const initializeRTL = () => {
  i18n.locale = "he"

  // Always use RTL since we're Hebrew only
  I18nManager.allowRTL(true)
  I18nManager.forceRTL(true)
}

// Get current language (always Hebrew)
export const getCurrentLanguage = () => "he"

// Check if current language is RTL (always true)
export const isRTL = () => true

export default i18n
