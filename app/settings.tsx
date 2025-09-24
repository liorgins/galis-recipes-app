import React from "react"
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native"
import { StatusBar } from "expo-status-bar"
import { SafeAreaView } from "react-native-safe-area-context"
import { useRouter } from "expo-router"
import { useLanguage } from "../contexts/LanguageContext"

export default function Settings() {
  const router = useRouter()
  const { t, isRTL } = useLanguage()

  return (
    <View style={[styles.container, isRTL && styles.rtlContainer]}>
      <StatusBar style="dark" backgroundColor="#f8f9fa" />
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.header, isRTL && styles.rtlHeader]}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>
              {isRTL ? "→ " : "← "}
              {t("common.back")}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
              {t("settings.appInfo")}
            </Text>

            <View style={styles.infoCard}>
              <Text style={[styles.appName, isRTL && styles.rtlText]}>
                {t("navigation.myRecipes")}
              </Text>
              <Text style={[styles.appVersion, isRTL && styles.rtlText]}>
                גרסה 1.0.0
              </Text>
              <Text style={[styles.appDescription, isRTL && styles.rtlText]}>
                אפליקציה לניהול מתכונים אישיים בעברית
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isRTL && styles.rtlText]}>
              {t("common.about")}
            </Text>

            <View style={styles.infoCard}>
              <Text style={[styles.featureText, isRTL && styles.rtlText]}>
                📝 הוספת מתכונים אישיים
              </Text>
              <Text style={[styles.featureText, isRTL && styles.rtlText]}>
                🔍 חיפוש וסינון מתכונים
              </Text>
              <Text style={[styles.featureText, isRTL && styles.rtlText]}>
                🏷️ ארגון לפי קטגוריות ותגיות
              </Text>
              <Text style={[styles.featureText, isRTL && styles.rtlText]}>
                ⭐ דירוג ורמת קושי
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  rtlContainer: {
    direction: "rtl",
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  rtlHeader: {
    flexDirection: "row-reverse",
  },
  backButton: {
    fontSize: 16,
    color: "#007AFF",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  rtlText: {
    textAlign: "right",
  },
  infoCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  appName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  appVersion: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  appDescription: {
    fontSize: 16,
    color: "#555",
    lineHeight: 22,
  },
  featureText: {
    fontSize: 16,
    color: "#333",
    marginBottom: 12,
    lineHeight: 24,
  },
})
