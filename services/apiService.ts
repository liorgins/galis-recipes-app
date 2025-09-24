import Constants from "expo-constants"
import {
  Recipe,
  CreateRecipe,
  RecipeFilter,
  Category,
  CreateCategory,
  Tag,
  CreateTag,
  ApiResponse,
  PaginatedResponse,
} from "../lib/api-schemas"
import {
  Recipe as LegacyRecipe,
  RecipeFilter as LegacyRecipeFilter,
  Category as LegacyCategory,
  Tag as LegacyTag,
} from "../types/recipe"

// Configuration
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  Constants.expoConfig?.extra?.api?.baseUrl ||
  "http://localhost:3000/api"

class ApiService {
  constructor() {
    console.log(`🔧 API Service initialized with base URL: ${API_BASE_URL}`)
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`

    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    }

    console.log(`🚀 API Request: ${config.method || "GET"} ${url}`)
    if (config.body) {
      console.log("📤 Request body:", config.body)
    }

    try {
      const response = await fetch(url, config)
      console.log(`📡 Response status: ${response.status}`)

      if (!response.ok) {
        const errorText = await response.text()
        const detailedError = {
          url,
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          body: errorText,
        }
        console.error(`❌ HTTP error! Details:`, detailedError)
        throw new Error(
          `HTTP ${response.status}: ${response.statusText} - ${errorText}`
        )
      }

      const data = await response.json()
      console.log("📥 Response data:", data)
      return data
    } catch (error) {
      if (
        error instanceof TypeError &&
        error.message === "Network request failed"
      ) {
        console.error(`🌐 NETWORK ERROR: Cannot reach ${url}`)
        console.error(`🔧 Check if:`)
        console.error(`   - API server is running`)
        console.error(`   - URL is correct: ${url}`)
        console.error(
          `   - Device can reach the server (use IP instead of localhost)`
        )
        console.error(`   - CORS is properly configured`)

        throw new Error(
          `Cannot connect to API server at ${url}. Check if server is running and accessible.`
        )
      }
      console.error(`❌ API request failed for ${endpoint}:`, error)
      throw error
    }
  }

  // Recipe operations
  async getRecipes(
    filter: RecipeFilter = {}
  ): Promise<PaginatedResponse<Recipe>> {
    const params = new URLSearchParams()

    Object.entries(filter).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          params.append(key, value.join(","))
        } else {
          params.append(key, value.toString())
        }
      }
    })

    const queryString = params.toString()
    const endpoint = queryString ? `/recipes?${queryString}` : "/recipes"

    return this.request<PaginatedResponse<Recipe>>(endpoint)
  }

  async getRecipeById(id: string): Promise<ApiResponse<Recipe>> {
    return this.request<ApiResponse<Recipe>>(`/recipes/${id}`)
  }

  async createRecipe(recipe: CreateRecipe): Promise<ApiResponse<Recipe>> {
    return this.request<ApiResponse<Recipe>>("/recipes", {
      method: "POST",
      body: JSON.stringify(recipe),
    })
  }

  async updateRecipe(
    id: string,
    updates: Partial<CreateRecipe>
  ): Promise<ApiResponse<Recipe>> {
    return this.request<ApiResponse<Recipe>>(`/recipes/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    })
  }

  async deleteRecipe(id: string): Promise<ApiResponse<void>> {
    return this.request<ApiResponse<void>>(`/recipes/${id}`, {
      method: "DELETE",
    })
  }

  // Category operations
  async getCategories(): Promise<ApiResponse<Category[]>> {
    return this.request<ApiResponse<Category[]>>("/categories")
  }

  async createCategory(
    category: CreateCategory
  ): Promise<ApiResponse<Category>> {
    return this.request<ApiResponse<Category>>("/categories", {
      method: "POST",
      body: JSON.stringify(category),
    })
  }

  async deleteCategory(id: string): Promise<ApiResponse<void>> {
    return this.request<ApiResponse<void>>(`/categories/${id}`, {
      method: "DELETE",
    })
  }

  // Tag operations
  async getTags(): Promise<ApiResponse<Tag[]>> {
    return this.request<ApiResponse<Tag[]>>("/tags")
  }

  async createTag(tag: CreateTag): Promise<ApiResponse<Tag>> {
    return this.request<ApiResponse<Tag>>("/tags", {
      method: "POST",
      body: JSON.stringify(tag),
    })
  }

  async deleteTag(id: string): Promise<ApiResponse<void>> {
    return this.request<ApiResponse<void>>(`/tags/${id}`, {
      method: "DELETE",
    })
  }

  // System operations
  async initializeDatabase(): Promise<ApiResponse<void>> {
    return this.request<ApiResponse<void>>("/init", {
      method: "POST",
    })
  }

  // Helper method to convert API Recipe to legacy Recipe format
  convertApiRecipeToLegacy(apiRecipe: Recipe): LegacyRecipe {
    return {
      ...apiRecipe,
      id: apiRecipe._id || "",
      createdAt: apiRecipe.createdAt
        ? new Date(apiRecipe.createdAt)
        : new Date(),
      updatedAt: apiRecipe.updatedAt
        ? new Date(apiRecipe.updatedAt)
        : new Date(),
    } as LegacyRecipe
  }

  // Helper method to convert legacy Recipe to API format
  convertLegacyRecipeToApi(legacyRecipe: any): CreateRecipe {
    const { id, _id, createdAt, updatedAt, ...recipeData } = legacyRecipe
    return recipeData
  }
}

export const apiService = new ApiService()

// Helper class for seamless migration from Realm to API
export class RecipeServiceAPI {
  // Recipe CRUD operations with legacy interface
  async getRecipes(): Promise<LegacyRecipe[]> {
    try {
      const response = await apiService.getRecipes()
      if (response.success && response.data) {
        return response.data.map((recipe) =>
          apiService.convertApiRecipeToLegacy(recipe)
        )
      }
      return []
    } catch (error) {
      console.error("Error getting recipes:", error)
      return []
    }
  }

  async getRecipeById(id: string): Promise<LegacyRecipe | null> {
    try {
      const response = await apiService.getRecipeById(id)
      if (response.success && response.data) {
        return apiService.convertApiRecipeToLegacy(response.data)
      }
      return null
    } catch (error) {
      console.error("Error getting recipe by id:", error)
      return null
    }
  }

  async saveRecipe(
    recipe: Omit<LegacyRecipe, "id" | "createdAt" | "updatedAt">
  ): Promise<LegacyRecipe> {
    try {
      const createRecipe = apiService.convertLegacyRecipeToApi(recipe)
      const response = await apiService.createRecipe(createRecipe)
      if (response.success && response.data) {
        return apiService.convertApiRecipeToLegacy(response.data)
      }
      throw new Error(response.error || "Failed to save recipe")
    } catch (error) {
      console.error("Error saving recipe:", error)
      throw error
    }
  }

  async updateRecipe(
    id: string,
    updates: Partial<LegacyRecipe>
  ): Promise<LegacyRecipe | null> {
    try {
      const apiUpdates = apiService.convertLegacyRecipeToApi(updates)
      const response = await apiService.updateRecipe(id, apiUpdates)
      if (response.success && response.data) {
        return apiService.convertApiRecipeToLegacy(response.data)
      }
      return null
    } catch (error) {
      console.error("Error updating recipe:", error)
      return null
    }
  }

  async deleteRecipe(id: string): Promise<boolean> {
    try {
      const response = await apiService.deleteRecipe(id)
      return response.success
    } catch (error) {
      console.error("Error deleting recipe:", error)
      return false
    }
  }

  // Search and filter recipes
  async searchRecipes(filter: LegacyRecipeFilter): Promise<LegacyRecipe[]> {
    try {
      const response = await apiService.getRecipes(filter)
      if (response.success && response.data) {
        return response.data.map((recipe) =>
          apiService.convertApiRecipeToLegacy(recipe)
        )
      }
      return []
    } catch (error) {
      console.error("Error searching recipes:", error)
      return []
    }
  }

  // Categories
  async getCategories(): Promise<LegacyCategory[]> {
    try {
      const response = await apiService.getCategories()
      if (response.success && response.data) {
        return response.data.map((cat) => ({ ...cat, id: cat._id || "" }))
      }
      return []
    } catch (error) {
      console.error("Error getting categories:", error)
      return []
    }
  }

  async saveCategory(
    category: Omit<LegacyCategory, "id">
  ): Promise<LegacyCategory> {
    try {
      const { id, ...createCategory } = category as any
      const response = await apiService.createCategory(createCategory)
      if (response.success && response.data) {
        return { ...response.data, id: response.data._id || "" }
      }
      throw new Error(response.error || "Failed to save category")
    } catch (error) {
      console.error("Error saving category:", error)
      throw error
    }
  }

  // Tags
  async getTags(): Promise<LegacyTag[]> {
    try {
      const response = await apiService.getTags()
      if (response.success && response.data) {
        return response.data.map((tag) => ({ ...tag, id: tag._id || "" }))
      }
      return []
    } catch (error) {
      console.error("Error getting tags:", error)
      return []
    }
  }

  async saveTag(tag: Omit<LegacyTag, "id">): Promise<LegacyTag> {
    try {
      const { id, ...createTag } = tag as any
      const response = await apiService.createTag(createTag)
      if (response.success && response.data) {
        return { ...response.data, id: response.data._id || "" }
      }
      throw new Error(response.error || "Failed to save tag")
    } catch (error) {
      console.error("Error saving tag:", error)
      throw error
    }
  }

  // Initialize database
  async initializeDefaultData(): Promise<void> {
    try {
      await apiService.initializeDatabase()
      console.log("Database initialized successfully")
    } catch (error) {
      console.error("Error initializing database:", error)
    }
  }
}

export const recipeServiceAPI = new RecipeServiceAPI()
