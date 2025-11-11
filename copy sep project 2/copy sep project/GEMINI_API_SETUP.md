# Google Gemini API Setup Guide

## Getting Your API Key

1. **Go to Google AI Studio**: Visit [https://aistudio.google.com/](https://aistudio.google.com/)

2. **Sign in**: Use your Google account to sign in

3. **Get API Key**: 
   - Click on "Get API key" in the left sidebar
   - Click "Create API key"
   - Choose "Create API key in new project" or select an existing project
   - Copy the generated API key

4. **Set Up Environment Variable**:
   - Open your `.env.local` file in the project root
   - Replace `PLACEHOLDER_API_KEY` with your actual API key:
   ```
   VITE_GEMINI_API_KEY=your_actual_api_key_here
   ```

5. **Restart Development Server**: After updating the API key, restart your development server for the changes to take effect.

## Important Notes

- Keep your API key secure and never commit it to version control
- The `.env.local` file is already in `.gitignore` to prevent accidental commits
- Google AI Studio provides free tier usage for testing and development
- Make sure to review Google's usage policies and pricing

## Testing

Once you've set up the API key, try generating a timetable through the admin dashboard to verify everything works correctly.