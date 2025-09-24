# MongoDB Atlas Setup Guide

This guide will help you connect your Galis Recipes app to MongoDB Atlas.

## 🚀 Quick Start

Your app is now configured with Realm Database which provides:

- ✅ **Local database** - Works offline
- ✅ **Hebrew data** - Categories, tags, and recipes in Hebrew
- ✅ **Real-time updates** - No more AsyncStorage limitations
- 🔄 **Ready for MongoDB Atlas sync** - When you're ready

## 📱 Current Status

Your app is already working with a **local Realm database** that:

- Stores recipes, categories, and tags locally
- Provides better performance than AsyncStorage
- Supports complex queries and filtering
- Is ready to sync with MongoDB Atlas when configured

## 🌐 Setting up MongoDB Atlas (Optional)

### Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Create a free account
3. Create a new cluster (free tier available)

### Step 2: Set up Atlas App Services

1. In Atlas dashboard, go to "App Services"
2. Click "Create a New App"
3. Choose "Build your own App"
4. Name your app (e.g., "galis-recipes")
5. Select your cluster
6. Choose "No template" or "Sync" template

### Step 3: Configure Device Sync (Optional)

1. In App Services, go to "Device Sync"
2. Enable sync for your app
3. Configure sync rules for your data models
4. Choose "Development Mode" for easier setup

### Step 4: Get Your App ID

1. In App Services dashboard, find your App ID
2. Copy the App ID (format: `app-xxxxx`)

### Step 5: Update App Configuration

Update `app.json` with your Atlas App ID:

```json
"extra": {
  "atlas": {
    "appId": "your-actual-atlas-app-id-here",
    "clusterName": "your-cluster-name",
    "databaseName": "galis-recipes"
  }
}
```

### Step 6: Enable Sync in Database Config

Update `database/config.ts` to use Atlas sync:

```typescript
// Uncomment and configure Atlas sync
static async initializeWithSync(appId: string, userId: string): Promise<Realm> {
  const app = new Realm.App({ id: appId })

  // Add authentication logic here
  const user = await app.logIn(Realm.Credentials.anonymous())

  return await Realm.open({
    schema: schemas,
    sync: {
      user,
      partitionValue: userId,
    },
  })
}
```

## 📊 Database Schema

Your app uses these collections:

### Recipes

```typescript
{
  _id: ObjectId,
  title: string,
  description: string,
  ingredients: string[],
  instructions: string[],
  prepTime: number,
  cookTime: number,
  servings: number,
  difficulty: "קל" | "בינוני" | "קשה",
  category: string,
  tags: string[],
  imageUrl?: string,
  notes?: string,
  rating?: number,
  createdAt: Date,
  updatedAt: Date
}
```

### Categories

```typescript
{
  _id: ObjectId,
  name: string,        // Hebrew names like "ארוחת בוקר"
  color: string,       // Hex color code
  icon?: string        // Emoji icon
}
```

### Tags

```typescript
{
  _id: ObjectId,
  name: string,        // Hebrew names like "צמחוני"
  color: string        // Hex color code
}
```

## 🔄 Migration Benefits

By switching to Realm/MongoDB, you get:

- **Better Performance**: Real database queries vs JSON parsing
- **Offline Support**: Works without internet connection
- **Real-time Sync**: When connected to Atlas (optional)
- **Complex Queries**: Search across multiple fields efficiently
- **Data Integrity**: Proper database schema and validation
- **Scalability**: Ready for thousands of recipes

## 🛠 Troubleshooting

### App won't start

- Check if Realm is properly installed: `npm list realm`
- Clear Metro cache: `npx expo start --clear`

### Database errors

- Check console logs for detailed error messages
- Ensure database schema is compatible
- Try deleting and reinstalling the app for schema changes

### Sync issues (if using Atlas)

- Verify App ID is correct
- Check internet connection
- Ensure sync rules are properly configured in Atlas

## 📱 Testing Your Setup

Your app should now:

1. ✅ Start successfully with Realm database
2. ✅ Show Hebrew categories and tags
3. ✅ Save recipes to local database
4. ✅ Search and filter recipes efficiently
5. ✅ Work offline

Test by adding a new recipe and restarting the app - your data should persist!

## 🌟 Next Steps

1. **Test locally** - Make sure everything works offline
2. **Set up Atlas** (optional) - For cloud sync and backup
3. **Add authentication** - For user-specific data
4. **Configure sync rules** - For multi-device support
5. **Add image storage** - For recipe photos

Your Hebrew recipe app is now ready with a real database! 🇮🇱✨
