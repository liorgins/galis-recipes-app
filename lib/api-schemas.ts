// Shared schemas between mobile app and API
// This file should mirror the API schemas for consistency

export interface Recipe {
  _id?: string
  title: string
  description: string
  ingredients: string[]
  instructions: string[]
  prepTime: number // in minutes
  cookTime: number // in minutes
  servings: number
  difficulty: "קל" | "בינוני" | "קשה"
  category: string
  tags: string[]
  imageUrl?: string
  notes?: string
  rating?: number // 1-5 stars
  createdAt?: Date
  updatedAt?: Date
}

export interface CreateRecipe {
  title: string
  description: string
  ingredients: string[]
  instructions: string[]
  prepTime: number
  cookTime: number
  servings: number
  difficulty: "קל" | "בינוני" | "קשה"
  category: string
  tags: string[]
  imageUrl?: string
  notes?: string
  rating?: number
}

export interface RecipeFilter {
  searchQuery?: string
  category?: string
  tags?: string[]
  difficulty?: "קל" | "בינוני" | "קשה"
  maxPrepTime?: number
  maxCookTime?: number
  minRating?: number
  limit?: number
  offset?: number
}

export interface Category {
  _id?: string
  name: string
  color: string
  icon?: string
}

export interface CreateCategory {
  name: string
  color: string
  icon?: string
}

export interface Tag {
  _id?: string
  name: string
  color: string
}

export interface CreateTag {
  name: string
  color: string
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T = any> {
  success: boolean
  data: T[]
  pagination: {
    total: number
    limit: number
    offset: number
    hasMore: boolean
  }
  error?: string
}
