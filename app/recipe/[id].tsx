import React, { useState, useEffect, useCallback } from "react"
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native"
import { StatusBar } from "expo-status-bar"
import { SafeAreaView } from "react-native-safe-area-context"
import { useRouter, useLocalSearchParams } from "expo-router"
import { Recipe, Category, Tag } from "../../types/recipe"
import { recipeService } from "../../services/recipeServiceConfig"
import { useLanguage } from "../../contexts/LanguageContext"

export default function RecipeDetail() {
  const router = useRouter()
  const { id } = useLocalSearchParams()
  const { t, isRTL } = useLanguage()
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)

  // Function to detect if text contains Hebrew characters
  const containsHebrew = (text: string): boolean => {
    return /[\u0590-\u05FF]/.test(text)
  }

  // Check if the recipe content is in Hebrew
  const isRecipeInHebrew = recipe
    ? containsHebrew(recipe.title) ||
      containsHebrew(recipe.description) ||
      recipe.ingredients.some((ingredient) => containsHebrew(ingredient)) ||
      recipe.instructions.some((instruction) => containsHebrew(instruction))
    : false

  const shouldUseRTL = isRTL || isRecipeInHebrew

  const loadRecipe = useCallback(async () => {
    if (!id || typeof id !== "string") {
      Alert.alert(t("common.error"), "Invalid recipe ID")
      router.back()
      return
    }

    try {
      setLoading(true)
      const [recipeData, categoriesData, tagsData] = await Promise.all([
        recipeService.getRecipeById(id),
        recipeService.getCategories(),
        recipeService.getTags(),
      ])

      if (!recipeData) {
        Alert.alert(t("common.error"), t("messages.recipeNotFound"))
        router.back()
        return
      }

      setRecipe(recipeData)
      setCategories(categoriesData)
      setTags(tagsData)
    } catch (error) {
      console.error("Error loading recipe:", error)
      Alert.alert(t("common.error"), t("messages.failedToLoadRecipe"))
      router.back()
    } finally {
      setLoading(false)
    }
  }, [id, t, router])

  useEffect(() => {
    loadRecipe()
  }, [loadRecipe])

  const deleteRecipe = async () => {
    if (!recipe) return

    Alert.alert(
      t("confirmations.deleteRecipe"),
      t("confirmations.deleteRecipeMessage"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: async () => {
            const success = await recipeService.deleteRecipe(recipe.id)
            if (success) {
              router.back()
            } else {
              Alert.alert(t("common.error"), t("messages.failedToDeleteRecipe"))
            }
          },
        },
      ]
    )
  }

  const formatTime = (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes} ${t("recipe.minutes")}`
    }
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    const hourText = hours > 1 ? t("recipe.hours") : t("recipe.hour")
    return remainingMinutes > 0
      ? `${hours} ${hourText} ${remainingMinutes} ${t("recipe.minutes")}`
      : `${hours} ${hourText}`
  }

  const getDifficultyColor = (difficulty: Recipe["difficulty"]): string => {
    switch (difficulty) {
      case "קל":
        return "#4CAF50"
      case "בינוני":
        return "#FF9800"
      case "קשה":
        return "#F44336"
      default:
        return "#757575"
    }
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Text key={index} style={styles.star}>
        {index < rating ? "⭐" : "☆"}
      </Text>
    ))
  }

  if (loading) {
    return (
      <View style={[styles.container, shouldUseRTL && styles.rtlContainer]}>
        <StatusBar style="dark" backgroundColor="#f8f9fa" />
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <Text style={[styles.loadingText, shouldUseRTL && styles.rtlText]}>
              {t("messages.loadingRecipe")}
            </Text>
          </View>
        </SafeAreaView>
      </View>
    )
  }

  if (!recipe) {
    return (
      <View style={[styles.container, shouldUseRTL && styles.rtlContainer]}>
        <StatusBar style="dark" backgroundColor="#f8f9fa" />
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.errorContainer}>
            <Text style={[styles.errorText, shouldUseRTL && styles.rtlText]}>
              {t("messages.recipeNotFound")}
            </Text>
          </View>
        </SafeAreaView>
      </View>
    )
  }

  const category = categories.find((c) => c.name === recipe.category)

  return (
    <View style={[styles.container, shouldUseRTL && styles.rtlContainer]}>
      <StatusBar style="dark" backgroundColor="#f8f9fa" />
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.header, shouldUseRTL && styles.rtlHeader]}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>
              {shouldUseRTL ? "→ " : "← "}
              {t("common.back")}
            </Text>
          </TouchableOpacity>
          <View
            style={[
              styles.headerActions,
              shouldUseRTL && styles.rtlHeaderActions,
            ]}
          >
            <TouchableOpacity
              onPress={() => router.push(`/add-recipe?id=${recipe.id}`)}
              style={styles.editButton}
            >
              <Text style={styles.editButtonText}>{t("common.edit")}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={deleteRecipe}
              style={styles.deleteButton}
            >
              <Text style={styles.deleteButtonText}>{t("common.delete")}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Title and Basic Info */}
          <View style={styles.titleSection}>
            <Text style={[styles.title, shouldUseRTL && styles.rtlText]}>
              {recipe.title}
            </Text>
            <Text style={[styles.description, shouldUseRTL && styles.rtlText]}>
              {recipe.description}
            </Text>

            <View style={[styles.metaInfo, shouldUseRTL && styles.rtlMetaInfo]}>
              <View
                style={[
                  styles.difficultyBadge,
                  { backgroundColor: getDifficultyColor(recipe.difficulty) },
                ]}
              >
                <Text style={styles.difficultyText}>
                  {t(`difficulty.${recipe.difficulty.toLowerCase()}`)}
                </Text>
              </View>

              {category && (
                <View
                  style={[
                    styles.categoryBadge,
                    { backgroundColor: category.color },
                  ]}
                >
                  <Text style={styles.categoryText}>
                    {category.icon} {category.name}
                  </Text>
                </View>
              )}
            </View>

            {recipe.rating && (
              <View style={styles.ratingContainer}>
                <View style={styles.starsContainer}>
                  {renderStars(recipe.rating)}
                </View>
                <Text style={styles.ratingText}>{recipe.rating}/5</Text>
              </View>
            )}
          </View>

          {/* Time and Servings */}
          <View style={styles.timeServingsSection}>
            <View style={styles.timeServingsGrid}>
              <View style={styles.timeServingsItem}>
                <Text
                  style={[
                    styles.timeServingsLabel,
                    shouldUseRTL && styles.rtlText,
                  ]}
                >
                  {t("recipe.prepTime")}
                </Text>
                <Text
                  style={[
                    styles.timeServingsValue,
                    shouldUseRTL && styles.rtlText,
                  ]}
                >
                  {formatTime(recipe.prepTime)}
                </Text>
              </View>
              <View style={styles.timeServingsItem}>
                <Text
                  style={[
                    styles.timeServingsLabel,
                    shouldUseRTL && styles.rtlText,
                  ]}
                >
                  {t("recipe.cookTime")}
                </Text>
                <Text
                  style={[
                    styles.timeServingsValue,
                    shouldUseRTL && styles.rtlText,
                  ]}
                >
                  {formatTime(recipe.cookTime)}
                </Text>
              </View>
              <View style={styles.timeServingsItem}>
                <Text
                  style={[
                    styles.timeServingsLabel,
                    shouldUseRTL && styles.rtlText,
                  ]}
                >
                  {t("recipe.totalTime")}
                </Text>
                <Text
                  style={[
                    styles.timeServingsValue,
                    shouldUseRTL && styles.rtlText,
                  ]}
                >
                  {formatTime(recipe.prepTime + recipe.cookTime)}
                </Text>
              </View>
              <View style={styles.timeServingsItem}>
                <Text
                  style={[
                    styles.timeServingsLabel,
                    shouldUseRTL && styles.rtlText,
                  ]}
                >
                  {t("recipe.servings")}
                </Text>
                <Text
                  style={[
                    styles.timeServingsValue,
                    shouldUseRTL && styles.rtlText,
                  ]}
                >
                  {recipe.servings}
                </Text>
              </View>
            </View>
          </View>

          {/* Tags */}
          {recipe.tags.length > 0 && (
            <View style={styles.tagsSection}>
              <Text
                style={[styles.sectionTitle, shouldUseRTL && styles.rtlText]}
              >
                {t("recipe.tags")}
              </Text>
              <View
                style={[
                  styles.tagsContainer,
                  shouldUseRTL && styles.rtlTagsContainer,
                ]}
              >
                {recipe.tags.map((tagName, index) => {
                  const tag = tags.find((t) => t.name === tagName)
                  return (
                    <View
                      key={index}
                      style={[
                        styles.tag,
                        { backgroundColor: tag?.color || "#E0E0E0" },
                      ]}
                    >
                      <Text style={styles.tagText}>{tagName}</Text>
                    </View>
                  )
                })}
              </View>
            </View>
          )}

          {/* Ingredients */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, shouldUseRTL && styles.rtlText]}>
              {t("recipe.ingredients")}
            </Text>
            {recipe.ingredients.map((ingredient, index) => (
              <View
                key={index}
                style={[
                  styles.ingredientItem,
                  shouldUseRTL && styles.rtlIngredientItem,
                ]}
              >
                <Text
                  style={[
                    styles.bulletPoint,
                    shouldUseRTL && styles.rtlBulletPoint,
                  ]}
                >
                  •
                </Text>
                <Text
                  style={[
                    styles.ingredientText,
                    shouldUseRTL && styles.rtlText,
                  ]}
                >
                  {ingredient}
                </Text>
              </View>
            ))}
          </View>

          {/* Instructions */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, shouldUseRTL && styles.rtlText]}>
              {t("recipe.instructions")}
            </Text>
            {recipe.instructions.map((instruction, index) => (
              <View
                key={index}
                style={[
                  styles.instructionItem,
                  shouldUseRTL && styles.rtlInstructionItem,
                ]}
              >
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <Text
                  style={[
                    styles.instructionText,
                    shouldUseRTL && styles.rtlText,
                  ]}
                >
                  {instruction}
                </Text>
              </View>
            ))}
          </View>

          {/* Notes */}
          {recipe.notes && (
            <View style={styles.section}>
              <Text
                style={[styles.sectionTitle, shouldUseRTL && styles.rtlText]}
              >
                {t("recipe.notes")}
              </Text>
              <View style={styles.notesContainer}>
                <Text
                  style={[styles.notesText, shouldUseRTL && styles.rtlText]}
                >
                  {recipe.notes}
                </Text>
              </View>
            </View>
          )}

          {/* Recipe Info */}
          <View style={styles.infoSection}>
            <Text style={[styles.infoText, shouldUseRTL && styles.rtlText]}>
              {t("recipe.created")}: {recipe.createdAt.toLocaleDateString()}
            </Text>
            {recipe.updatedAt.getTime() !== recipe.createdAt.getTime() && (
              <Text style={[styles.infoText, shouldUseRTL && styles.rtlText]}>
                {t("recipe.updated")}: {recipe.updatedAt.toLocaleDateString()}
              </Text>
            )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 18,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 18,
    color: "#666",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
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
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  rtlHeaderActions: {
    flexDirection: "row-reverse",
  },
  editButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 10,
  },
  editButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#ff4444",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  titleSection: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: "#666",
    lineHeight: 24,
    marginBottom: 15,
  },
  metaInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 10,
  },
  difficultyText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  categoryText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  starsContainer: {
    flexDirection: "row",
    marginRight: 10,
  },
  star: {
    fontSize: 20,
    marginRight: 2,
  },
  ratingText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "500",
  },
  timeServingsSection: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  timeServingsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  timeServingsItem: {
    width: "48%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  timeServingsLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 5,
    textTransform: "uppercase",
    fontWeight: "500",
  },
  timeServingsValue: {
    fontSize: 16,
    color: "#333",
    fontWeight: "bold",
    textAlign: "center",
  },
  tagsSection: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  section: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  ingredientItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  bulletPoint: {
    fontSize: 16,
    color: "#007AFF",
    marginRight: 10,
    marginTop: 2,
    fontWeight: "bold",
  },
  ingredientText: {
    fontSize: 16,
    color: "#333",
    flex: 1,
    lineHeight: 24,
  },
  instructionItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 15,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
    marginTop: 2,
  },
  stepNumberText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  instructionText: {
    fontSize: 16,
    color: "#333",
    flex: 1,
    lineHeight: 24,
  },
  notesContainer: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#007AFF",
  },
  notesText: {
    fontSize: 16,
    color: "#666",
    lineHeight: 24,
    fontStyle: "italic",
  },
  infoSection: {
    paddingVertical: 20,
    alignItems: "center",
  },
  infoText: {
    fontSize: 12,
    color: "#999",
    marginBottom: 5,
  },
  // RTL Styles
  rtlText: {
    textAlign: "right",
  },
  rtlMetaInfo: {
    flexDirection: "row-reverse",
  },
  rtlTagsContainer: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
  },
  rtlIngredientItem: {
    flexDirection: "row-reverse",
  },
  rtlBulletPoint: {
    marginLeft: 10,
    marginRight: 0,
  },
  rtlInstructionItem: {
    flexDirection: "row-reverse",
  },
})
