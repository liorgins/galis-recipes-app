import AsyncStorage from "@react-native-async-storage/async-storage"
import { Recipe, RecipeFilter, Category, Tag } from "../types/recipe"

const RECIPES_KEY = "recipes"
const CATEGORIES_KEY = "categories"
const TAGS_KEY = "tags"

// Default categories
const DEFAULT_CATEGORIES: Category[] = [
  { id: "1", name: "ארוחת בוקר", color: "#FF6B6B", icon: "🍳" },
  { id: "2", name: "ארוחת צהריים", color: "#4ECDC4", icon: "🥗" },
  { id: "3", name: "ארוחת ערב", color: "#45B7D1", icon: "🍽️" },
  { id: "4", name: "קינוח", color: "#96CEB4", icon: "🍰" },
  { id: "5", name: "חטיפים", color: "#FFEAA7", icon: "🍿" },
  { id: "6", name: "משקאות", color: "#DDA0DD", icon: "🥤" },
]

// Default tags
const DEFAULT_TAGS: Tag[] = [
  { id: "1", name: "צמחוני", color: "#4CAF50" },
  { id: "2", name: "טבעוני", color: "#8BC34A" },
  { id: "3", name: "ללא גלוטן", color: "#FF9800" },
  { id: "4", name: "ללא חלב", color: "#03DAC6" },
  { id: "5", name: "מהיר", color: "#E91E63" },
  { id: "6", name: "בריא", color: "#4CAF50" },
  { id: "7", name: "אוכל נחמה", color: "#FF5722" },
  { id: "8", name: "חריף", color: "#F44336" },
  { id: "9", name: "דל פחמימות", color: "#9C27B0" },
  { id: "10", name: "עשיר בחלבון", color: "#2196F3" },
]

// Sample recipes
const SAMPLE_RECIPES: Omit<Recipe, "createdAt" | "updatedAt">[] = [
  {
    id: "recipe-carbonara-001",
    title: "Classic Spaghetti Carbonara",
    description:
      "A traditional Italian pasta dish with eggs, cheese, and pancetta.",
    ingredients: [
      "400g spaghetti",
      "200g pancetta or guanciale, diced",
      "4 large eggs",
      "100g Pecorino Romano cheese, grated",
      "2 cloves garlic, minced",
      "Black pepper to taste",
      "Salt for pasta water",
    ],
    instructions: [
      "Bring a large pot of salted water to boil and cook spaghetti according to package directions.",
      "While pasta cooks, heat a large skillet over medium heat. Add pancetta and cook until crispy.",
      "In a bowl, whisk together eggs, grated cheese, and black pepper.",
      "Reserve 1 cup pasta water before draining the spaghetti.",
      "Add hot pasta to the skillet with pancetta. Remove from heat.",
      "Quickly stir in the egg mixture, adding pasta water gradually to create a creamy sauce.",
      "Serve immediately with extra cheese and black pepper.",
    ],
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    difficulty: "בינוני",
    category: "ארוחת ערב",
    tags: ["אוכל נחמה", "מהיר"],
    rating: 5,
  },
  {
    id: "recipe-avocado-toast-002",
    title: "Avocado Toast with Poached Egg",
    description:
      "A healthy and delicious breakfast featuring creamy avocado and a perfectly poached egg.",
    ingredients: [
      "2 slices whole grain bread",
      "1 ripe avocado",
      "2 eggs",
      "1 tbsp white vinegar",
      "Salt and pepper to taste",
      "Red pepper flakes (optional)",
      "Lemon juice",
    ],
    instructions: [
      "Toast the bread slices until golden brown.",
      "Bring a pot of water to a gentle simmer and add vinegar.",
      "Crack each egg into a small bowl, then gently slide into the simmering water.",
      "Poach eggs for 3-4 minutes until whites are set but yolks are still runny.",
      "Meanwhile, mash the avocado with salt, pepper, and a squeeze of lemon juice.",
      "Spread avocado mixture on toast.",
      "Top each toast with a poached egg and sprinkle with red pepper flakes if desired.",
    ],
    prepTime: 5,
    cookTime: 10,
    servings: 2,
    difficulty: "קל",
    category: "ארוחת בוקר",
    tags: ["בריא", "צמחוני", "מהיר"],
    rating: 4,
  },
  {
    id: "recipe-cookies-003",
    title: "Chocolate Chip Cookies",
    description:
      "Soft and chewy chocolate chip cookies that are perfect for any occasion.",
    ingredients: [
      "2¼ cups all-purpose flour",
      "1 tsp baking soda",
      "1 tsp salt",
      "1 cup butter, softened",
      "¾ cup granulated sugar",
      "¾ cup brown sugar",
      "2 large eggs",
      "2 tsp vanilla extract",
      "2 cups chocolate chips",
    ],
    instructions: [
      "Preheat oven to 375°F (190°C).",
      "In a bowl, whisk together flour, baking soda, and salt.",
      "In a large bowl, cream together butter and both sugars until light and fluffy.",
      "Beat in eggs one at a time, then add vanilla.",
      "Gradually mix in the flour mixture until just combined.",
      "Stir in chocolate chips.",
      "Drop rounded tablespoons of dough onto ungreased baking sheets.",
      "Bake for 9-11 minutes until golden brown.",
      "Cool on baking sheet for 2 minutes before transferring to wire rack.",
    ],
    prepTime: 15,
    cookTime: 25,
    servings: 24,
    difficulty: "קל",
    category: "קינוח",
    tags: ["אוכל נחמה"],
    rating: 5,
  },
  {
    id: "recipe-creme-brulee-004",
    title: "קרם ברולה",
    description:
      "5 רכיבים ו-15 דקות זמן עבודה, ויש לכם קינוח כשר לפסח של קרם וניל אפוי, בציפוי קרמל פריך",
    ingredients: [
      "חצי ליטר שמנת מתוקה",
      "חצי מקל וניל",
      "חצי כוס סוכר לבן",
      "5 חלמונים",
      "מעט סוכר חום",
    ],
    instructions: [
      "מחממים תנור ל-140 מעלות.",
      "חוצים את מקל הווניל לאורכו ומוציאים את הגרגרים.",
      "מחממים שמנת עם 1/4 כוס סוכר לבן וגרגרי מקל הווניל, עד שהיא מגיעה לסף רתיחה ולא יותר.",
      "בינתיים מערבבים במטרפה בקערה נפרדת את החלמונים עם 1/4 כוס סוכר לבן.",
      "יוצקים את השמנת בזילוף עדין ואיטי אל החלמונים תוך כדי ערבוב. מסננים את התערובת ויוצקים לכלים מתאימים.",
      "מניחים את כל הכלים בתבנית גדולה, מכניסים לתוך התנור ושופכים לתבנית הגדולה מים רותחים עד לחצי הגובה של הכלים.",
      "אופים כ-30 דקות ומצננים היטב (קודם בטמפרטורת החדר ואז במקרר).",
      "לפני ההגשה מפזרים סוכר חום מעל הקרם ומקרמלים את הסוכר בעזרת מבער (ברנר).",
    ],
    prepTime: 15,
    cookTime: 45,
    servings: 6,
    difficulty: "בינוני",
    category: "קינוח",
    tags: ["אוכל נחמה"],
    rating: 5,
    notes: "מתכון מקורי מאתר מאקו - קינוח כשר לפסח",
  },
]

class RecipeService {
  // Reset to Hebrew default data (for migration from English)
  async resetToHebrewDefaults(): Promise<void> {
    try {
      await AsyncStorage.setItem(
        CATEGORIES_KEY,
        JSON.stringify(DEFAULT_CATEGORIES)
      )
      await AsyncStorage.setItem(TAGS_KEY, JSON.stringify(DEFAULT_TAGS))
    } catch (error) {
      console.error("Error resetting to Hebrew defaults:", error)
    }
  }

  // Initialize default data if not exists
  async initializeDefaultData(): Promise<void> {
    try {
      const existingCategories = await this.getCategories()
      if (existingCategories.length === 0) {
        await AsyncStorage.setItem(
          CATEGORIES_KEY,
          JSON.stringify(DEFAULT_CATEGORIES)
        )
      }

      const existingTags = await this.getTags()
      if (existingTags.length === 0) {
        await AsyncStorage.setItem(TAGS_KEY, JSON.stringify(DEFAULT_TAGS))
      }

      const existingRecipes = await this.getRecipes()
      if (existingRecipes.length === 0) {
        // Add sample recipes with predefined IDs
        const recipesWithDates = SAMPLE_RECIPES.map((recipe) => ({
          ...recipe,
          createdAt: new Date(),
          updatedAt: new Date(),
        }))
        await AsyncStorage.setItem(
          RECIPES_KEY,
          JSON.stringify(recipesWithDates)
        )
      }
    } catch (error) {
      console.error("Error initializing default data:", error)
    }
  }

  // Recipe CRUD operations
  async getRecipes(): Promise<Recipe[]> {
    try {
      const recipesJson = await AsyncStorage.getItem(RECIPES_KEY)
      if (recipesJson) {
        const recipes = JSON.parse(recipesJson)
        return recipes.map((recipe: any) => ({
          ...recipe,
          createdAt: new Date(recipe.createdAt),
          updatedAt: new Date(recipe.updatedAt),
        }))
      }
      return []
    } catch (error) {
      console.error("Error getting recipes:", error)
      return []
    }
  }

  async getRecipeById(id: string): Promise<Recipe | null> {
    try {
      const recipes = await this.getRecipes()
      return recipes.find((recipe) => recipe.id === id) || null
    } catch (error) {
      console.error("Error getting recipe by id:", error)
      return null
    }
  }

  async saveRecipe(
    recipe: Omit<Recipe, "id" | "createdAt" | "updatedAt">
  ): Promise<Recipe> {
    try {
      const recipes = await this.getRecipes()
      const newRecipe: Recipe = {
        ...recipe,
        id: Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      recipes.push(newRecipe)
      await AsyncStorage.setItem(RECIPES_KEY, JSON.stringify(recipes))
      return newRecipe
    } catch (error) {
      console.error("Error saving recipe:", error)
      throw error
    }
  }

  async updateRecipe(
    id: string,
    updates: Partial<Recipe>
  ): Promise<Recipe | null> {
    try {
      const recipes = await this.getRecipes()
      const index = recipes.findIndex((recipe) => recipe.id === id)

      if (index === -1) {
        return null
      }

      const updatedRecipe = {
        ...recipes[index],
        ...updates,
        updatedAt: new Date(),
      }

      recipes[index] = updatedRecipe
      await AsyncStorage.setItem(RECIPES_KEY, JSON.stringify(recipes))
      return updatedRecipe
    } catch (error) {
      console.error("Error updating recipe:", error)
      return null
    }
  }

  async deleteRecipe(id: string): Promise<boolean> {
    try {
      const recipes = await this.getRecipes()
      const filteredRecipes = recipes.filter((recipe) => recipe.id !== id)

      if (filteredRecipes.length === recipes.length) {
        return false // Recipe not found
      }

      await AsyncStorage.setItem(RECIPES_KEY, JSON.stringify(filteredRecipes))
      return true
    } catch (error) {
      console.error("Error deleting recipe:", error)
      return false
    }
  }

  // Search and filter recipes
  async searchRecipes(filter: RecipeFilter): Promise<Recipe[]> {
    try {
      const recipes = await this.getRecipes()

      return recipes.filter((recipe) => {
        // Search query filter
        if (filter.searchQuery) {
          const query = filter.searchQuery.toLowerCase()
          const matchesTitle = recipe.title.toLowerCase().includes(query)
          const matchesDescription = recipe.description
            .toLowerCase()
            .includes(query)
          const matchesIngredients = recipe.ingredients.some((ingredient) =>
            ingredient.toLowerCase().includes(query)
          )
          const matchesTags = recipe.tags.some((tag) =>
            tag.toLowerCase().includes(query)
          )

          if (
            !matchesTitle &&
            !matchesDescription &&
            !matchesIngredients &&
            !matchesTags
          ) {
            return false
          }
        }

        // Category filter
        if (filter.category && recipe.category !== filter.category) {
          return false
        }

        // Tags filter
        if (filter.tags && filter.tags.length > 0) {
          const hasMatchingTag = filter.tags.some((tag) =>
            recipe.tags.includes(tag)
          )
          if (!hasMatchingTag) {
            return false
          }
        }

        // Difficulty filter
        if (filter.difficulty && recipe.difficulty !== filter.difficulty) {
          return false
        }

        // Time filters
        if (filter.maxPrepTime && recipe.prepTime > filter.maxPrepTime) {
          return false
        }

        if (filter.maxCookTime && recipe.cookTime > filter.maxCookTime) {
          return false
        }

        // Rating filter
        if (
          filter.minRating &&
          (!recipe.rating || recipe.rating < filter.minRating)
        ) {
          return false
        }

        return true
      })
    } catch (error) {
      console.error("Error searching recipes:", error)
      return []
    }
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    try {
      const categoriesJson = await AsyncStorage.getItem(CATEGORIES_KEY)
      return categoriesJson ? JSON.parse(categoriesJson) : []
    } catch (error) {
      console.error("Error getting categories:", error)
      return []
    }
  }

  async saveCategory(category: Omit<Category, "id">): Promise<Category> {
    try {
      const categories = await this.getCategories()
      const newCategory: Category = {
        ...category,
        id: Date.now().toString(),
      }

      categories.push(newCategory)
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories))
      return newCategory
    } catch (error) {
      console.error("Error saving category:", error)
      throw error
    }
  }

  // Tags
  async getTags(): Promise<Tag[]> {
    try {
      const tagsJson = await AsyncStorage.getItem(TAGS_KEY)
      return tagsJson ? JSON.parse(tagsJson) : []
    } catch (error) {
      console.error("Error getting tags:", error)
      return []
    }
  }

  async saveTag(tag: Omit<Tag, "id">): Promise<Tag> {
    try {
      const tags = await this.getTags()
      const newTag: Tag = {
        ...tag,
        id: Date.now().toString(),
      }

      tags.push(newTag)
      await AsyncStorage.setItem(TAGS_KEY, JSON.stringify(tags))
      return newTag
    } catch (error) {
      console.error("Error saving tag:", error)
      throw error
    }
  }
}

export const recipeService = new RecipeService()
