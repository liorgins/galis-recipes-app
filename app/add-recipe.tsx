import React, { useState, useEffect, useCallback } from "react"
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native"
import { StatusBar } from "expo-status-bar"
import { SafeAreaView } from "react-native-safe-area-context"
import { useRouter, useLocalSearchParams } from "expo-router"
import { Recipe, Category, Tag } from "../types/recipe"
import { recipeService } from "../services/recipeServiceConfig"

export default function AddRecipe() {
  const router = useRouter()
  const { id } = useLocalSearchParams()
  const isEditing = !!id

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [ingredients, setIngredients] = useState([""])
  const [instructions, setInstructions] = useState([""])
  const [prepTime, setPrepTime] = useState("")
  const [cookTime, setCookTime] = useState("")
  const [servings, setServings] = useState("")
  const [difficulty, setDifficulty] = useState<Recipe["difficulty"]>("קל")
  const [category, setCategory] = useState("")
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [notes, setNotes] = useState("")
  const [rating, setRating] = useState("")

  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const [categoriesData, tagsData] = await Promise.all([
        recipeService.getCategories(),
        recipeService.getTags(),
      ])

      setCategories(categoriesData)
      setTags(tagsData)

      if (isEditing && typeof id === "string") {
        const recipe = await recipeService.getRecipeById(id)
        if (recipe) {
          setTitle(recipe.title)
          setDescription(recipe.description)
          setIngredients(recipe.ingredients)
          setInstructions(recipe.instructions)
          setPrepTime(recipe.prepTime.toString())
          setCookTime(recipe.cookTime.toString())
          setServings(recipe.servings.toString())
          setDifficulty(recipe.difficulty)
          setCategory(recipe.category)
          setSelectedTags(recipe.tags)
          setNotes(recipe.notes || "")
          setRating(recipe.rating?.toString() || "")
        }
      }
    } catch (error) {
      console.error("Error loading data:", error)
      Alert.alert("Error", "Failed to load data")
    }
  }, [id, isEditing])

  useEffect(() => {
    loadData()
  }, [loadData])

  const addIngredient = () => {
    setIngredients([...ingredients, ""])
  }

  const updateIngredient = (index: number, value: string) => {
    const newIngredients = [...ingredients]
    newIngredients[index] = value
    setIngredients(newIngredients)
  }

  const removeIngredient = (index: number) => {
    if (ingredients.length > 1) {
      const newIngredients = ingredients.filter((_, i) => i !== index)
      setIngredients(newIngredients)
    }
  }

  const addInstruction = () => {
    setInstructions([...instructions, ""])
  }

  const updateInstruction = (index: number, value: string) => {
    const newInstructions = [...instructions]
    newInstructions[index] = value
    setInstructions(newInstructions)
  }

  const removeInstruction = (index: number) => {
    if (instructions.length > 1) {
      const newInstructions = instructions.filter((_, i) => i !== index)
      setInstructions(newInstructions)
    }
  }

  const toggleTag = (tagName: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagName)
        ? prev.filter((t) => t !== tagName)
        : [...prev, tagName]
    )
  }

  const validateForm = (): boolean => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a recipe title")
      return false
    }
    if (!description.trim()) {
      Alert.alert("Error", "Please enter a recipe description")
      return false
    }
    if (ingredients.filter((i) => i.trim()).length === 0) {
      Alert.alert("Error", "Please add at least one ingredient")
      return false
    }
    if (instructions.filter((i) => i.trim()).length === 0) {
      Alert.alert("Error", "Please add at least one instruction")
      return false
    }
    if (!prepTime || isNaN(Number(prepTime)) || Number(prepTime) < 0) {
      Alert.alert("Error", "Please enter a valid prep time")
      return false
    }
    if (!cookTime || isNaN(Number(cookTime)) || Number(cookTime) < 0) {
      Alert.alert("Error", "Please enter a valid cook time")
      return false
    }
    if (!servings || isNaN(Number(servings)) || Number(servings) < 1) {
      Alert.alert("Error", "Please enter a valid number of servings")
      return false
    }
    if (!category) {
      Alert.alert("Error", "Please select a category")
      return false
    }
    if (
      rating &&
      (isNaN(Number(rating)) || Number(rating) < 1 || Number(rating) > 5)
    ) {
      Alert.alert("Error", "Rating must be between 1 and 5")
      return false
    }
    return true
  }

  const saveRecipe = async () => {
    if (!validateForm()) return

    try {
      setLoading(true)

      const recipeData = {
        title: title.trim(),
        description: description.trim(),
        ingredients: ingredients.filter((i) => i.trim()).map((i) => i.trim()),
        instructions: instructions.filter((i) => i.trim()).map((i) => i.trim()),
        prepTime: Number(prepTime),
        cookTime: Number(cookTime),
        servings: Number(servings),
        difficulty,
        category,
        tags: selectedTags,
        notes: notes.trim() || undefined,
        rating: rating ? Number(rating) : undefined,
      }

      if (isEditing && typeof id === "string") {
        await recipeService.updateRecipe(id, recipeData)
        Alert.alert("Success", "Recipe updated successfully!")
      } else {
        await recipeService.saveRecipe(recipeData)
        Alert.alert("Success", "Recipe saved successfully!")
      }

      router.back()
    } catch (error) {
      console.error("Error saving recipe:", error)
      Alert.alert("Error", "Failed to save recipe")
    } finally {
      setLoading(false)
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" backgroundColor="#f8f9fa" />
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardAvoid}
        >
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {isEditing ? "Edit Recipe" : "Add Recipe"}
            </Text>
            <TouchableOpacity onPress={saveRecipe} disabled={loading}>
              <Text
                style={[styles.saveButton, loading && styles.disabledButton]}
              >
                {loading ? "Saving..." : "Save"}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
            {/* Basic Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Basic Information</Text>

              <Text style={styles.label}>Recipe Title *</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="Enter recipe title"
              />

              <Text style={styles.label}>Description *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe your recipe"
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Ingredients */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Ingredients *</Text>
                <TouchableOpacity
                  onPress={addIngredient}
                  style={styles.addButton}
                >
                  <Text style={styles.addButtonText}>+ Add</Text>
                </TouchableOpacity>
              </View>

              {ingredients.map((ingredient, index) => (
                <View key={index} style={styles.listItemContainer}>
                  <TextInput
                    style={[styles.input, styles.listInput]}
                    value={ingredient}
                    onChangeText={(value) => updateIngredient(index, value)}
                    placeholder={`Ingredient ${index + 1}`}
                  />
                  {ingredients.length > 1 && (
                    <TouchableOpacity
                      onPress={() => removeIngredient(index)}
                      style={styles.removeButton}
                    >
                      <Text style={styles.removeButtonText}>×</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>

            {/* Instructions */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Instructions *</Text>
                <TouchableOpacity
                  onPress={addInstruction}
                  style={styles.addButton}
                >
                  <Text style={styles.addButtonText}>+ Add</Text>
                </TouchableOpacity>
              </View>

              {instructions.map((instruction, index) => (
                <View key={index} style={styles.listItemContainer}>
                  <TextInput
                    style={[styles.input, styles.textArea, styles.listInput]}
                    value={instruction}
                    onChangeText={(value) => updateInstruction(index, value)}
                    placeholder={`Step ${index + 1}`}
                    multiline
                    numberOfLines={2}
                  />
                  {instructions.length > 1 && (
                    <TouchableOpacity
                      onPress={() => removeInstruction(index)}
                      style={styles.removeButton}
                    >
                      <Text style={styles.removeButtonText}>×</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>

            {/* Time & Servings */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Time & Servings</Text>

              <View style={styles.row}>
                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Prep Time (minutes) *</Text>
                  <TextInput
                    style={styles.input}
                    value={prepTime}
                    onChangeText={setPrepTime}
                    placeholder="30"
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Cook Time (minutes) *</Text>
                  <TextInput
                    style={styles.input}
                    value={cookTime}
                    onChangeText={setCookTime}
                    placeholder="45"
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <View style={styles.row}>
                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Servings *</Text>
                  <TextInput
                    style={styles.input}
                    value={servings}
                    onChangeText={setServings}
                    placeholder="4"
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.halfWidth}>
                  <Text style={styles.label}>Rating (1-5)</Text>
                  <TextInput
                    style={styles.input}
                    value={rating}
                    onChangeText={setRating}
                    placeholder="5"
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>

            {/* Difficulty */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Difficulty *</Text>
              <View style={styles.difficultyContainer}>
                {(["קל", "בינוני", "קשה"] as const).map((level) => (
                  <TouchableOpacity
                    key={level}
                    style={[
                      styles.difficultyButton,
                      difficulty === level && styles.selectedDifficulty,
                    ]}
                    onPress={() => setDifficulty(level)}
                  >
                    <Text
                      style={[
                        styles.difficultyText,
                        difficulty === level && styles.selectedDifficultyText,
                      ]}
                    >
                      {level}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Category */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Category *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.categoryContainer}>
                  {categories.map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.categoryButton,
                        { borderColor: cat.color },
                        category === cat.name && { backgroundColor: cat.color },
                      ]}
                      onPress={() =>
                        setCategory(category === cat.name ? "" : cat.name)
                      }
                    >
                      <Text
                        style={[
                          styles.categoryButtonText,
                          category === cat.name && styles.selectedCategoryText,
                        ]}
                      >
                        {cat.icon} {cat.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Tags */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tags</Text>
              <View style={styles.tagsContainer}>
                {tags.map((tag) => (
                  <TouchableOpacity
                    key={tag.id}
                    style={[
                      styles.tagButton,
                      { borderColor: tag.color },
                      selectedTags.includes(tag.name) && {
                        backgroundColor: tag.color,
                      },
                    ]}
                    onPress={() => toggleTag(tag.name)}
                  >
                    <Text
                      style={[
                        styles.tagButtonText,
                        selectedTags.includes(tag.name) &&
                          styles.selectedTagText,
                      ]}
                    >
                      {tag.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Notes */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Any additional notes or tips..."
                multiline
                numberOfLines={3}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  safeArea: {
    flex: 1,
  },
  keyboardAvoid: {
    flex: 1,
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
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  cancelButton: {
    fontSize: 16,
    color: "#666",
  },
  saveButton: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
  },
  disabledButton: {
    color: "#ccc",
  },
  form: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 15,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
    marginBottom: 5,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 15,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  halfWidth: {
    width: "48%",
  },
  listItemContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  listInput: {
    flex: 1,
    marginBottom: 0,
    marginRight: 10,
  },
  addButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  removeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#ff4444",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
  },
  removeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  difficultyContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  difficultyButton: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
    backgroundColor: "#fff",
  },
  selectedDifficulty: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  difficultyText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  selectedDifficultyText: {
    color: "#fff",
  },
  categoryContainer: {
    flexDirection: "row",
  },
  categoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: "#fff",
  },
  categoryButtonText: {
    fontSize: 14,
    color: "#666",
  },
  selectedCategoryText: {
    color: "#fff",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  tagButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: "#fff",
  },
  tagButtonText: {
    fontSize: 12,
    color: "#666",
  },
  selectedTagText: {
    color: "#fff",
  },
})
