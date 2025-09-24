export interface Recipe {
  id: string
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
  createdAt: Date
  updatedAt: Date
}

export interface RecipeFilter {
  searchQuery?: string
  category?: string
  tags?: string[]
  difficulty?: Recipe["difficulty"]
  maxPrepTime?: number
  maxCookTime?: number
  minRating?: number
}

export interface Category {
  id: string
  name: string
  color: string
  icon?: string
}

export interface Tag {
  id: string
  name: string
  color: string
}
