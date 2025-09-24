import React, { useState, useEffect, useCallback } from "react"
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native"
import { StatusBar } from "expo-status-bar"
import { SafeAreaView } from "react-native-safe-area-context"
import { useRouter } from "expo-router"
import { Recipe, RecipeFilter, Category, Tag } from "../types/recipe"
import { recipeService } from "../services/recipeServiceConfig"
import { useLanguage } from "../contexts/LanguageContext"

export default function Index() {
  const router = useRouter()
  const { t, isRTL } = useLanguage()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)

      const [recipesData, categoriesData, tagsData] = await Promise.all([
        recipeService.getRecipes(),
        recipeService.getCategories(),
        recipeService.getTags(),
      ])

      setRecipes(recipesData)
      setCategories(categoriesData)
      setTags(tagsData)
    } catch (error) {
      console.error("Error loading data:", error)
      Alert.alert(t("common.error"), t("messages.failedToLoadRecipes"))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    loadData()
  }, [loadData])

  const filterRecipes = useCallback(async () => {
    const filter: RecipeFilter = {
      searchQuery: searchQuery || undefined,
      category: selectedCategory || undefined,
      tags: selectedTags.length > 0 ? selectedTags : undefined,
    }

    const filtered = await recipeService.searchRecipes(filter)
    setFilteredRecipes(filtered)
  }, [searchQuery, selectedCategory, selectedTags])

  useEffect(() => {
    filterRecipes()
  }, [filterRecipes])

  const toggleTag = (tagName: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagName)
        ? prev.filter((t) => t !== tagName)
        : [...prev, tagName]
    )
  }

  const clearFilters = () => {
    setSearchQuery("")
    setSelectedCategory("")
    setSelectedTags([])
  }

  const deleteRecipe = async (id: string) => {
    Alert.alert(
      t("confirmations.deleteRecipe"),
      t("confirmations.deleteRecipeMessage"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: async () => {
            const success = await recipeService.deleteRecipe(id)
            if (success) {
              loadData()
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
      return `${minutes}m`
    }
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`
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

  const renderRecipeCard = ({ item }: { item: Recipe }) => {
    const category = categories.find((c) => c.name === item.category)
    return (
      <TouchableOpacity
        style={styles.recipeCard}
        onPress={() => router.push(`/recipe/${item.id}`)}
      >
        <View style={[styles.recipeHeader, isRTL && styles.rtlRecipeHeader]}>
          <View style={styles.recipeTitleContainer}>
            <Text style={styles.recipeTitle}>{item.title}</Text>
            <View
              style={[
                styles.difficultyBadge,
                { backgroundColor: getDifficultyColor(item.difficulty) },
              ]}
            >
              <Text style={styles.difficultyText}>{item.difficulty}</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => deleteRecipe(item.id)}
            style={styles.deleteButton}
          >
            <Text style={styles.deleteButtonText}>×</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.recipeDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={[styles.recipeInfo, isRTL && styles.rtlRecipeInfo]}>
          <Text style={styles.timeText}>
            ⏱️ {formatTime(item.prepTime + item.cookTime)}
          </Text>
          <Text style={styles.servingsText}>👥 {item.servings} servings</Text>
          {item.rating && (
            <Text style={styles.ratingText}>⭐ {item.rating}/5</Text>
          )}
        </View>

        {category && (
          <View
            style={[styles.categoryBadge, { backgroundColor: category.color }]}
          >
            <Text style={styles.categoryText}>
              {category.icon} {category.name}
            </Text>
          </View>
        )}

        {item.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {item.tags.slice(0, 3).map((tagName, index) => {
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
            {item.tags.length > 3 && (
              <Text style={styles.moreTagsText}>+{item.tags.length - 3}</Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    )
  }

  if (loading) {
    return (
      <View style={[styles.container, isRTL && styles.rtlContainer]}>
        <StatusBar style="dark" backgroundColor="#f8f9fa" />
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.loadingContainer}>
            <Text style={[styles.loadingText, isRTL && styles.rtlText]}>
              {t("messages.loadingRecipes")}
            </Text>
          </View>
        </SafeAreaView>
      </View>
    )
  }

  return (
    <View style={[styles.container, isRTL && styles.rtlContainer]}>
      <StatusBar style="dark" backgroundColor="#f8f9fa" />
      <SafeAreaView style={styles.safeArea}>
        <View>
          <View style={[styles.header, isRTL && styles.rtlHeader]}>
            <Text style={[styles.headerTitle, isRTL && styles.rtlText]}>
              {t("navigation.myRecipes")}
            </Text>
            <View
              style={[styles.headerButtons, isRTL && styles.rtlHeaderButtons]}
            >
              <TouchableOpacity
                style={styles.settingsButton}
                onPress={() => router.push("/settings")}
              >
                <Text style={styles.settingsButtonText}>⚙️</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => router.push("/add-recipe")}
              >
                <Text style={styles.addButtonText}>
                  {isRTL ? "+ " : "+ "}
                  {t("common.add")} {t("navigation.recipe")}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <TextInput
              style={[styles.searchInput, isRTL && styles.rtlTextInput]}
              placeholder={t("placeholders.searchRecipes")}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Category Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterContainer}
            contentContainerStyle={
              isRTL ? { flexDirection: "row-reverse" } : undefined
            }
          >
            <TouchableOpacity
              style={[
                styles.categoryFilter,
                selectedCategory === "" && styles.selectedFilter,
              ]}
              onPress={() => setSelectedCategory("")}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedCategory === "" && styles.selectedFilterText,
                ]}
              >
                {t("common.all")}
              </Text>
            </TouchableOpacity>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryFilter,
                  { borderColor: category.color },
                  selectedCategory === category.name && {
                    backgroundColor: category.color,
                  },
                ]}
                onPress={() =>
                  setSelectedCategory(
                    selectedCategory === category.name ? "" : category.name
                  )
                }
              >
                <Text
                  style={[
                    styles.filterText,
                    selectedCategory === category.name &&
                      styles.selectedFilterText,
                  ]}
                >
                  {category.icon} {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Tag Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tagFilterContainer}
            contentContainerStyle={
              isRTL ? { flexDirection: "row-reverse" } : undefined
            }
          >
            {tags.map((tag) => (
              <TouchableOpacity
                key={tag.id}
                style={[
                  styles.tagFilter,
                  { borderColor: tag.color },
                  selectedTags.includes(tag.name) && {
                    backgroundColor: tag.color,
                  },
                ]}
                onPress={() => toggleTag(tag.name)}
              >
                <Text
                  style={[
                    styles.tagFilterText,
                    selectedTags.includes(tag.name) &&
                      styles.selectedTagFilterText,
                  ]}
                >
                  {tag.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Clear Filters */}
          {(searchQuery || selectedCategory || selectedTags.length > 0) && (
            <TouchableOpacity
              style={styles.clearFiltersButton}
              onPress={clearFilters}
            >
              <Text style={[styles.clearFiltersText, isRTL && styles.rtlText]}>
                {t("common.clear")}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Recipe List */}
        <FlatList
          data={filteredRecipes}
          renderItem={renderRecipeCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.recipeList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, isRTL && styles.rtlText]}>
                {recipes.length === 0
                  ? t("messages.noRecipes")
                  : t("messages.noMatchingRecipes")}
              </Text>
            </View>
          }
        />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    gap: 30,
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
  headerButtons: {
    flexDirection: "row",
    alignItems: "center",
  },
  rtlHeaderButtons: {
    flexDirection: "row-reverse",
  },
  settingsButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginRight: 10,
  },
  settingsButtonText: {
    fontSize: 18,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  addButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#fff",
  },
  searchInput: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 25,
    fontSize: 16,
  },
  rtlTextInput: {
    textAlign: "right",
  },
  rtlText: {
    textAlign: "right",
  },
  filterContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#fff",
  },
  categoryFilter: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    marginHorizontal: 6,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  selectedFilter: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  filterText: {
    fontSize: 15,
    color: "#666",
    fontWeight: "500",
  },
  selectedFilterText: {
    color: "#fff",
  },
  tagFilterContainer: {
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: "#fff",
  },
  tagFilter: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    marginHorizontal: 5,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  tagFilterText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  selectedTagFilterText: {
    color: "#fff",
  },
  clearFiltersButton: {
    alignSelf: "center",
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginVertical: 10,
  },
  clearFiltersText: {
    color: "#007AFF",
    fontSize: 14,
    fontWeight: "500",
  },
  recipeList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  recipeCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recipeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  rtlRecipeHeader: {
    flexDirection: "row-reverse",
  },
  recipeTitleContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  recipeTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
    marginRight: 10,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  difficultyText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#ff4444",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  recipeDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
    lineHeight: 20,
  },
  recipeInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  rtlRecipeInfo: {
    flexDirection: "row-reverse",
  },
  timeText: {
    fontSize: 12,
    color: "#666",
    marginRight: 15,
  },
  servingsText: {
    fontSize: 12,
    color: "#666",
    marginRight: 15,
  },
  ratingText: {
    fontSize: 12,
    color: "#666",
  },
  categoryBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginBottom: 8,
  },
  categoryText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "500",
  },
  moreTagsText: {
    fontSize: 11,
    color: "#666",
    fontStyle: "italic",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
})
