import { recipeServiceAPI } from "./apiService"

// Now always use API service
export const recipeService = recipeServiceAPI

// For legacy code compatibility
export default recipeService

// Helper to check which service is being used
export const isUsingAPI = () => true
export const isUsingRealm = () => false

// For debugging
if (__DEV__) {
  console.log("🔧 Recipe Service Configuration: API Only")
}
