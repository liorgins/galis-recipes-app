import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react"
import i18n, { initializeRTL } from "../localization/i18n"

interface LanguageContextType {
  currentLanguage: string
  isRTL: boolean
  t: (key: string, options?: any) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
)

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [currentLanguage] = useState("he")
  const [isRightToLeft] = useState(true)

  useEffect(() => {
    initializeRTL()
  }, [])

  const t = (key: string, options?: any) => {
    return i18n.t(key, options)
  }

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        isRTL: isRightToLeft,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  )
}

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
