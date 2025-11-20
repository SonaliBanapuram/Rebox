// Enhanced Image Analysis using Google Gemini AI with High Accuracy
const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

// Debug logging
console.log('🔑 Gemini API Key Status:', GEMINI_API_KEY ? 'Found ✅' : 'Missing ❌');
if (GEMINI_API_KEY) {
  console.log('🔑 API Key preview:', GEMINI_API_KEY.substring(0, 20) + '...');
}

// Models to try in order (most compatible first)
const VISION_MODELS_TO_TRY = [
  'gemini-1.5-flash',
  'gemini-1.5-pro', 
  'gemini-pro-vision',
  'gemini-1.5-flash-latest'
];

// Text-only fallback models
const TEXT_MODELS = [
  'gemini-pro',
  'gemini-1.0-pro'
];

/**
 * Analyze image using Google Gemini Vision AI
 * @param {string} base64Image - Base64 encoded image string
 * @param {string} title - Item title
 * @param {string} description - Item description
 * @returns {Promise<Object>} Analysis results
 */
export const analyzeItemImage = async (base64Image, title = '', description = '') => {
  try {
    // Check if API key exists
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_API_KEY_HERE') {
      console.error('❌ Gemini API key is missing!');
      return getEnhancedFallbackAnalysis(title, base64Image);
    }
    
    console.log('🚀 Starting Enhanced Gemini AI analysis...');
    console.log('📝 Item Title:', title);
    console.log('📝 Description:', description);
    
    // Remove data URL prefix if present
    const base64Data = base64Image.replace(/^data:image\/[a-z]+;base64,/, '');
    
    // First, try vision models with image
    console.log('🖼️ Trying vision models with image analysis...');
    for (const modelName of VISION_MODELS_TO_TRY) {
      try {
        console.log(`🔄 Trying vision model: ${modelName}...`);
        const result = await tryVisionModelAnalysis(modelName, base64Data, title, description);
        console.log(`✅ Success with vision model: ${modelName}`);
        return result;
      } catch (error) {
        console.warn(`❌ Vision model ${modelName} failed:`, error.message);
        // Continue to next model
      }
    }
    
    // If all vision models failed, try text-only analysis (no image)
    console.log('⚠️ All vision models failed. Trying text-only analysis...');
    for (const modelName of TEXT_MODELS) {
      try {
        console.log(`🔄 Trying text model: ${modelName}...`);
        const result = await tryTextOnlyAnalysis(modelName, title, description);
        console.log(`✅ Success with text model: ${modelName} (no image analysis)`);
        return result;
      } catch (error) {
        console.warn(`❌ Text model ${modelName} failed:`, error.message);
        // Continue to next model
      }
    }
    
    // If everything failed, use enhanced fallback
    console.warn('⚠️ All AI models failed. Using smart fallback analysis...');
    return getEnhancedFallbackAnalysis(title, base64Image);

  } catch (error) {
    console.error('❌ Image analysis error:', error);
    
    // Return error in expected format
    return {
      isValid: false,
      error: error.message,
      invalidReason: error.message
    };
  }
};

/**
 * Try analysis with a vision model (with image)
 */
async function tryVisionModelAnalysis(modelName, base64Data, title, description) {
  const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;

    const prompt = `You are an EXPERT AI analyzer for ReBox, a recycling and reuse platform. Analyze this image with MAXIMUM ACCURACY.

USER PROVIDED INFO:
- Title: "${title || 'Not provided'}"
- Description: "${description || 'Not provided'}"

🚨 CRITICAL VALIDATION RULES (REJECT IMMEDIATELY IF ANY APPLY):
1. ❌ Screenshots, screen captures, desktop UI, mobile UI, app interfaces
2. ❌ Code snippets, programming text, terminal windows
3. ❌ Memes, cartoons, digital art, illustrations, graphics
4. ❌ Documents, PDFs, text files, spreadsheets
5. ❌ Charts, graphs, diagrams, infographics
6. ❌ Websites, web pages, browser windows
7. ❌ Inappropriate or explicit content
8. ❌ Any non-physical digital content

✅ ONLY ACCEPT: Real photographs of physical items (clothes, bags, electronics, books, furniture, stationery, etc.)

ANALYSIS REQUIREMENTS - Provide JSON response with this EXACT structure (no markdown, no extra text):

{
  "isValid": boolean,
  "invalidReason": "specific reason if false, null if true",
  "itemIdentification": "ultra-detailed description of what you see (e.g., 'Navy blue polyester backpack with padded straps, front zippered pocket, and laptop compartment')",
  "confidence": "High/Medium/Low",
  "titleMatch": {
    "matches": boolean,
    "explanation": "detailed explanation of match/mismatch"
  },
  "condition": "Excellent/Good/Fair/Poor",
  "conditionDetails": "specific observations about wear, damage, cleanliness, scratches, stains, etc.",
  "category": "EXACT match from: Bags & Backpacks, Books & Textbooks, Stationery, Electronics, Clothes & Accessories, Furniture, Sports Equipment, Kitchen Items, Other",
  "materials": ["specific materials: cotton, polyester, leather, plastic, metal, wood, etc."],
  "reusability": {
    "potential": "High/Medium/Low",
    "uses": ["3-4 specific ways to reuse this item"],
    "targetUsers": ["who would benefit most"]
  },
  "recyclability": {
    "isRecyclable": boolean,
    "recyclableComponents": ["specific parts that can be recycled"],
    "recyclingInstructions": "how to recycle"
  },
  "environmentalImpact": {
    "level": "High/Medium/Low",
    "co2SavedKg": realistic_number,
    "wastePrevented": "specific waste prevented",
    "reasoning": "why this impact level"
  },
  "qualityChecks": {
    "functionalityStatus": "Working/Needs Repair/Broken/Unknown",
    "cleanliness": "Clean/Needs Cleaning/Dirty",
    "completeness": "Complete/Missing Parts/Damaged"
  },
  "suggestions": ["3-4 specific actionable tips for listing"],
  "warnings": ["safety concerns or important notes"],
  "estimatedAge": "Brand New/Less than 1 year/1-3 years/3-5 years/5+ years/Vintage",
  "keyFeatures": ["3-5 standout visible features"]
}

BE EXTREMELY SPECIFIC. If you see a digital/screenshot/UI element, IMMEDIATELY set isValid to false.
Analyze ONLY what you can clearly see. Provide realistic environmental impact based on item type and production footprint.`;

    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: prompt
            },
            {
              inline_data: {
                mime_type: "image/jpeg",
                data: base64Data
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.3,
        topK: 32,
        topP: 1,
        maxOutputTokens: 2048,
      }
    };

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Gemini API error:', errorData);
      console.error('🔍 Try checking available models at: https://ai.google.dev/gemini-api/docs/models/gemini');
      
      // If it's a 404, the model isn't available
      if (response.status === 404) {
        console.error('💡 Model not found. Your API key may need to use: gemini-pro (text+image)');
        throw new Error(`Model not available. Try regenerating your API key at: https://aistudio.google.com/app/apikey`);
      }
      
      throw new Error(`Gemini API error: ${response.status} - ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      console.error('Invalid Gemini response:', data);
      throw new Error('Invalid response from Gemini API');
    }

    const analysisText = data.candidates[0].content.parts[0].text;
    console.log('Gemini AI Response:', analysisText);
    
    // Try to parse JSON response
    let analysis;
    try {
      // Extract JSON from markdown code blocks if present
      const jsonMatch = analysisText.match(/```json\n([\s\S]*?)\n```/) || 
                       analysisText.match(/```\n([\s\S]*?)\n```/) ||
                       analysisText.match(/\{[\s\S]*\}/);
      const jsonText = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : analysisText;
      analysis = JSON.parse(jsonText);
      
      // Check if image is valid
      if (analysis.isValid === false) {
        console.log('❌ Image rejected by AI:', analysis.invalidReason);
        return {
          isValid: false,
          invalidReason: analysis.invalidReason || 'Image does not show a valid physical item for recycling/reuse',
          error: analysis.invalidReason || 'Image does not show a valid physical item for recycling/reuse'
        };
      }
      
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.log('Raw text:', analysisText);
      
      // Try to extract key information even if JSON parsing fails
      analysis = {
        identification: extractField(analysisText, 'identification') || 'Analysis completed',
        titleMatch: extractField(analysisText, 'titleMatch') || 'Unknown',
        conditionAssessment: extractField(analysisText, 'conditionAssessment') || 'Good',
        reusability: extractField(analysisText, 'reusability') || analysisText.substring(0, 200),
        recyclability: extractField(analysisText, 'recyclability') || 'Please review details',
        environmentalImpact: extractField(analysisText, 'environmentalImpact') || 'Medium',
        suggestions: extractArray(analysisText, 'suggestions') || ['Review the detailed analysis'],
        recommendedCategory: extractField(analysisText, 'recommendedCategory') || 'Other',
        fullAnalysis: analysisText
      };
    }

    // Return the analysis object directly (with isValid, not wrapped in success)
    console.log('✅ Analysis complete:', analysis);
    return analysis;
}

/**
 * Try text-only analysis (no image, just title and description)
 */
async function tryTextOnlyAnalysis(modelName, title, description) {
  const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;

  const prompt = `You are an expert AI analyzer for a recycling and reuse platform. Based ONLY on the title and description provided (no image available), provide intelligent analysis.

ITEM INFO:
- Title: "${title || 'Not specified'}"
- Description: "${description || 'Not specified'}"

Provide detailed JSON response (no markdown):
{
  "isValid": true,
  "itemIdentification": "Detailed description based on title: ${title}",
  "confidence": "Medium",
  "titleMatch": {
    "matches": true,
    "explanation": "No image available for verification - assuming title is accurate"
  },
  "condition": "Good",
  "conditionDetails": "⚠️ Image analysis unavailable. Based on description: ${description || 'Please inspect item physically'}",
  "category": "Determine best category from this list: Bags & Backpacks, Books & Textbooks, Stationery, Electronics, Clothes & Accessories, Furniture, Sports Equipment, Kitchen Items, Other",
  "materials": ["Determine likely materials based on item type"],
  "reusability": {
    "potential": "High",
    "uses": ["Suggest 3 specific ways to reuse this type of item"],
    "targetUsers": ["Students", "Professionals", "General public"]
  },
  "recyclability": {
    "isRecyclable": true,
    "recyclableComponents": ["Suggest recyclable parts for this item type"],
    "recyclingInstructions": "Contact local recycling center for proper disposal"
  },
  "environmentalImpact": {
    "level": "Medium",
    "co2SavedKg": 5,
    "wastePrevented": "Prevents item from landfill waste",
    "reasoning": "Reusing items reduces manufacturing emissions and resource consumption"
  },
  "qualityChecks": {
    "functionalityStatus": "Unknown",
    "cleanliness": "Unknown", 
    "completeness": "Unknown"
  },
  "suggestions": [
    "⚠️ Image analysis unavailable",
    "Add clear photos from multiple angles",
    "Describe condition in detail",
    "Mention any defects or wear"
  ],
  "warnings": ["⚠️ AI image analysis unavailable - please provide detailed description and photos"],
  "estimatedAge": "Unknown",
  "keyFeatures": ["Based on item type, suggest typical features"]
}

Be specific and helpful based on the title and description provided.`;

  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: prompt
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.4,
      topK: 32,
      topP: 1,
      maxOutputTokens: 2048,
    }
  };

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Text model ${modelName} failed: ${response.status} - ${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  
  if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
    throw new Error('Invalid response from text model');
  }

  const analysisText = data.candidates[0].content.parts[0].text;
  console.log('📝 Text-only AI Response:', analysisText.substring(0, 200) + '...');
  
  // Parse JSON
  let jsonText = analysisText.trim();
  if (jsonText.startsWith('```')) {
    jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
  }

  const analysis = JSON.parse(jsonText);
  console.log('✅ Text-only analysis complete:', analysis);
  
  return analysis;
}

/**
 * Enhanced fallback analysis when AI is unavailable
 */
const getEnhancedFallbackAnalysis = (itemTitle, imageBase64) => {
  console.log('⚠️ Using enhanced fallback analysis');
  
  const category = categorizeFromTitle(itemTitle);
  
  return {
    isValid: true,
    itemIdentification: `${itemTitle} - AI analysis unavailable, manual verification recommended`,
    confidence: 'Low',
    titleMatch: {
      matches: true,
      explanation: 'Unable to verify - AI analysis unavailable'
    },
    condition: 'Good',
    conditionDetails: 'Visual inspection recommended - AI analysis not performed',
    category: category,
    materials: ['Unknown - manual specification recommended'],
    reusability: {
      potential: 'Medium',
      uses: [
        'Can be reused for its original purpose',
        'Suitable for donation or sharing',
        'Extends product lifecycle'
      ],
      targetUsers: ['Students', 'Community members', 'General public']
    },
    recyclability: {
      isRecyclable: true,
      recyclableComponents: ['Check local recycling guidelines'],
      recyclingInstructions: 'Contact local recycling center for proper disposal instructions'
    },
    environmentalImpact: {
      level: 'Medium',
      co2SavedKg: 5,
      wastePrevented: 'Prevents item from entering landfill',
      reasoning: 'Reusing items reduces manufacturing impact and resource consumption'
    },
    qualityChecks: {
      functionalityStatus: 'Unknown',
      cleanliness: 'Unknown',
      completeness: 'Unknown'
    },
    suggestions: [
      'Add multiple photos from different angles',
      'Describe condition and any defects in detail',
      'Mention brand, size, or model if applicable',
      'Include measurements if relevant'
    ],
    warnings: ['AI analysis unavailable - please provide detailed manual description'],
    estimatedAge: 'Unknown',
    keyFeatures: ['See item description for details']
  };
};

/**
 * Smart categorization based on title keywords
 */
const categorizeFromTitle = (title) => {
  if (!title) return 'Other';
  
  const titleLower = title.toLowerCase();
  
  const categoryKeywords = {
    'Bags & Backpacks': ['bag', 'backpack', 'handbag', 'purse', 'satchel', 'tote', 'luggage', 'suitcase'],
    'Books & Textbooks': ['book', 'textbook', 'novel', 'guide', 'manual', 'journal', 'magazine', 'dictionary'],
    'Stationery': ['pen', 'pencil', 'notebook', 'eraser', 'ruler', 'stapler', 'highlighter', 'marker', 'scissors'],
    'Electronics': ['phone', 'laptop', 'tablet', 'charger', 'headphone', 'speaker', 'keyboard', 'mouse', 'camera', 'calculator'],
    'Clothes & Accessories': ['shirt', 'pant', 'dress', 'jacket', 'shoe', 'hat', 'scarf', 'belt', 'watch', 'jeans', 'sweater'],
    'Furniture': ['chair', 'table', 'desk', 'shelf', 'cabinet', 'lamp', 'bed', 'sofa', 'couch', 'stool'],
    'Sports Equipment': ['ball', 'bat', 'racket', 'bike', 'bicycle', 'skate', 'gym', 'sport', 'fitness', 'yoga'],
    'Kitchen Items': ['plate', 'cup', 'bottle', 'container', 'utensil', 'pot', 'pan', 'bowl', 'mug', 'flask']
  };

  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(keyword => titleLower.includes(keyword))) {
      return category;
    }
  }

  return 'Other';
};

// Helper function to extract field from text
const extractField = (text, fieldName) => {
  const regex = new RegExp(`"${fieldName}"\\s*:\\s*"([^"]*)"`, 'i');
  const match = text.match(regex);
  return match ? match[1] : null;
};

// Helper function to extract array from text
const extractArray = (text, fieldName) => {
  const regex = new RegExp(`"${fieldName}"\\s*:\\s*\\[([^\\]]+)\\]`, 'i');
  const match = text.match(regex);
  if (match) {
    return match[1].split(',').map(s => s.trim().replace(/"/g, ''));
  }
  return null;
};

/**
 * Fallback analysis when API is not available
 */
export const basicImageAnalysis = (title, description, category) => {
  return {
    success: true,
    analysis: {
      identification: `${title || 'Item'} - Basic analysis`,
      conditionAssessment: 'Good',
      reusability: 'This item appears suitable for reuse. Please ensure it\'s clean and functional.',
      recyclability: 'Check local recycling guidelines for proper disposal if not reused.',
      environmentalImpact: 'Medium',
      suggestions: [
        'Clean the item before sharing',
        'Provide accurate description of any defects',
        'Consider donating if not claimed'
      ],
      recommendedCategory: category || 'Other'
    },
    isBasicAnalysis: true
  };
};

/**
 * Extract category from AI analysis for form auto-fill
 */
export const extractCategoryFromAnalysis = (analysis) => {
  return analysis?.category || 'Other';
};

/**
 * Extract condition from AI analysis for form auto-fill
 */
export const extractConditionFromAnalysis = (analysis) => {
  if (!analysis?.condition) return 'good';
  
  const conditionMap = {
    'Excellent': 'excellent',
    'Good': 'good',
    'Fair': 'fair',
    'Poor': 'poor'
  };
  
  return conditionMap[analysis.condition] || 'good';
};

export default {
  analyzeItemImage,
  basicImageAnalysis,
  extractCategoryFromAnalysis,
  extractConditionFromAnalysis
};
