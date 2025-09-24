import { Stack } from "expo-router"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { I18nManager } from "react-native"
import { LanguageProvider } from "../contexts/LanguageContext"
import { useEffect } from "react"

export default function RootLayout() {
  useEffect(() => {
    const initializeApp = async () => {
      // Initialize RTL support on app start
      I18nManager.allowRTL(true)
      console.log("App initialized - using API service")
    }

    initializeApp()
  }, [])

  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <Stack>
          <Stack.Screen
            name="index"
            options={{ title: "המתכונים שלי", headerShown: false }}
          />
          <Stack.Screen
            name="add-recipe"
            options={{ title: "הוסף מתכון", headerShown: false }}
          />
          <Stack.Screen
            name="recipe/[id]"
            options={{ title: "מתכון", headerShown: false }}
          />
          <Stack.Screen
            name="settings"
            options={{ title: "הגדרות", headerShown: false }}
          />
        </Stack>
      </LanguageProvider>
    </SafeAreaProvider>
  )
}
