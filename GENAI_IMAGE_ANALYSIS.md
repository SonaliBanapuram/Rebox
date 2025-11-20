# GenAI Image Analysis Setup Guide

## Overview
This project uses **Google Gemini AI** to analyze uploaded item images and provide intelligent insights about reusability, recyclability, and environmental impact.

## Features

### 🤖 AI-Powered Analysis
- **Item Identification**: Confirms or corrects item title
- **Condition Assessment**: Rates condition (Excellent/Good/Fair/Poor)
- **Reusability Analysis**: Suggests ways to reuse the item
- **Recyclability Check**: Identifies recyclable materials
- **Environmental Impact**: Rates the environmental benefit (High/Medium/Low)
- **Smart Suggestions**: Provides 2-3 practical recommendations
- **Auto-Category**: Suggests the best category for the item

### ⚡ Automatic Triggers
- Analysis starts **immediately after image upload**
- Results appear within 2-3 seconds
- Form fields auto-populate based on AI suggestions
- Fallback to basic analysis if API is unavailable

## Setup Instructions

### Step 1: Get Gemini API Key (FREE)

1. **Visit Google AI Studio**
   - Go to: https://makersuite.google.com/app/apikey
   - Sign in with your Google account

2. **Create API Key**
   - Click "Get API Key"
   - Click "Create API Key in new project"
   - Copy the generated API key

3. **Free Tier Limits**
   - 60 requests per minute
   - 1,500 requests per day
   - Perfect for development and small projects

### Step 2: Configure Environment Variables

1. **Create `.env` file** in project root:
   ```bash
   # In: C:\Users\hello\rebox\.env
   ```

2. **Add your API key**:
   ```
   REACT_APP_GEMINI_API_KEY=YOUR_API_KEY_HERE
   ```

3. **Replace `YOUR_API_KEY_HERE`** with your actual API key from Step 1

### Step 3: Update .gitignore

Make sure `.env` is in your `.gitignore`:
```
# .gitignore
.env
.env.local
.env.development.local
.env.test.local
.env.production.local
```

### Step 4: Restart Development Server

```bash
# Stop current server (Ctrl+C)
npm start
```

## How It Works

### 1. **User Uploads Image**
```
User selects image → File validated (<1MB) → Preview shown
```

### 2. **Automatic Analysis**
```
Image converted to Base64 → 
Sent to Gemini AI API → 
AI analyzes image → 
Results displayed in UI
```

### 3. **Smart Form Population**
```
AI suggests category → Auto-fills category dropdown
AI assesses condition → Auto-selects condition
User can override any suggestion
```

## API Request Example

```javascript
const requestBody = {
  contents: [
    {
      parts: [
        { text: "Analyze this item for recycling..." },
        { 
          inline_data: {
            mime_type: "image/jpeg",
            data: base64Image
          }
        }
      ]
    }
  ]
};

const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody)
  }
);
```

## Response Format

### Successful Analysis
```json
{
  "success": true,
  "analysis": {
    "identification": "Blue Canvas Backpack",
    "conditionAssessment": "Good",
    "reusability": "This backpack can be reused for school, travel, or daily commute...",
    "recyclability": "The canvas material is recyclable...",
    "environmentalImpact": "High",
    "suggestions": [
      "Clean thoroughly before sharing",
      "Check all zippers and straps",
      "Include measurements in description"
    ],
    "recommendedCategory": "Bags & Backpacks"
  }
}
```

### Fallback (No API Key)
```json
{
  "success": true,
  "analysis": {
    "identification": "Item - Basic analysis",
    "conditionAssessment": "Good",
    "reusability": "This item appears suitable for reuse...",
    "recyclability": "Check local recycling guidelines...",
    "environmentalImpact": "Medium",
    "suggestions": [
      "Clean the item before sharing",
      "Provide accurate description of any defects"
    ],
    "recommendedCategory": "Other"
  },
  "isBasicAnalysis": true
}
```

## Error Handling

### No API Key
- Falls back to basic analysis
- Still provides useful suggestions
- No errors shown to user

### API Rate Limit Exceeded
- Catches error gracefully
- Falls back to basic analysis
- Logs error to console

### Invalid Image
- Shows user-friendly error message
- Allows user to try again
- Clears previous analysis

## Testing

### Without API Key (Fallback Mode)
1. Don't set `REACT_APP_GEMINI_API_KEY`
2. Upload image
3. See basic analysis results

### With API Key (Full AI Mode)
1. Set `REACT_APP_GEMINI_API_KEY` in `.env`
2. Restart server
3. Upload image
4. See detailed AI analysis in 2-3 seconds

## UI Components

### Loading State
```
🤖 Analyzing image with AI...
[Spinner animation]
```

### Analysis Results
- **Gradient card** with purple theme
- **Sections** for each analysis type
- **Impact badges** (High/Medium/Low)
- **Suggestion list** with bullets
- **Auto-populated fields** highlighted

## Cost Considerations

### Free Tier (Recommended for Development)
- ✅ 60 requests/minute
- ✅ 1,500 requests/day
- ✅ No credit card required
- ⚠️ Rate limited

### Pay-as-you-go (Production)
- First 1 million tokens free
- Very low cost per request ($0.00025/image)
- No rate limits
- Better performance

## Troubleshooting

### "API key not found"
- Check `.env` file exists
- Verify `REACT_APP_GEMINI_API_KEY=` line
- Restart development server

### "Rate limit exceeded"
- Wait 1 minute and try again
- Consider upgrading to paid tier
- Implement request throttling

### "Invalid API key"
- Generate new key in Google AI Studio
- Check for typos in `.env`
- Ensure no quotes around key

### Analysis not appearing
- Open browser console (F12)
- Check for error messages
- Verify API key is valid
- Check network tab for API calls

## Alternative AI Services

If you prefer not to use Gemini:

### 1. **OpenAI GPT-4 Vision**
- Change API endpoint
- Update request format
- Requires paid API key

### 2. **Azure Computer Vision**
- Microsoft's vision API
- Good for production
- More expensive

### 3. **Clarifai**
- Specialized in image recognition
- Good free tier
- Easy to integrate

## Production Deployment

### Environment Variables
```bash
# Vercel/Netlify
REACT_APP_GEMINI_API_KEY=your_key_here

# Firebase Hosting
firebase functions:config:set gemini.key="your_key_here"
```

### Security Best Practices
1. **Never commit API keys** to git
2. **Use environment variables** for all keys
3. **Implement rate limiting** on client side
4. **Monitor API usage** in Google AI Studio
5. **Rotate keys periodically**

## Performance Optimization

### Client-Side Caching
```javascript
// Cache recent analyses
const analysisCache = new Map();
const cacheKey = imageHash; // Use image hash as key
if (analysisCache.has(cacheKey)) {
  return analysisCache.get(cacheKey);
}
```

### Request Debouncing
```javascript
// Wait for user to finish typing before analyzing
const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};
```

## Future Enhancements

- [ ] Batch image analysis
- [ ] Analysis history/cache
- [ ] Multiple language support
- [ ] Custom prompts per category
- [ ] Confidence scoring
- [ ] A/B testing different prompts
- [ ] Analytics on analysis accuracy

## Support

For issues:
1. Check console for errors
2. Verify API key is valid
3. Test with fallback mode
4. Check Google AI Studio status
5. Review rate limits

---

**Ready to use!** Just add your API key and start analyzing images with AI! 🚀
