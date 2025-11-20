// Image Analysis using OpenAI GPT-4 Vision
const OPENAI_API_KEY = process.env.REACT_APP_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

console.log('🔑 OpenAI API Key Status:', OPENAI_API_KEY ? 'Found ✅' : 'Missing ❌');
if (OPENAI_API_KEY) {
  console.log('🔑 API Key preview:', OPENAI_API_KEY.substring(0, 20) + '...');
}

/**
 * Analyze image using OpenAI GPT-4 Vision
 * @param {string} base64Image - Base64 encoded image string
 * @param {string} title - Item title
 * @param {string} description - Item description
 * @returns {Promise<Object>} Analysis results
 */
export const analyzeItemImage = async (base64Image, title = '', description = '') => {
  try {
    // Check if API key exists
    if (!OPENAI_API_KEY) {
      console.error('❌ OpenAI API key is missing!');
      return getEnhancedFallbackAnalysis(title, base64Image);
    }
    
    console.log('🚀 Starting OpenAI GPT-4 Vision analysis...');
    console.log('📝 Item Title:', title);
    console.log('📝 Description:', description);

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
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt
            },
            {
              type: "image_url",
              image_url: {
                url: base64Image,
                detail: "high"
              }
            }
          ]
        }
      ],
      max_tokens: 2000,
      temperature: 0.3
    };

    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ OpenAI API error:', errorData);
      
      if (response.status === 401) {
        throw new Error('Invalid OpenAI API key. Please check your API key.');
      } else if (response.status === 429) {
        throw new Error('OpenAI rate limit exceeded. Please try again later.');
      }
      
      throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error('Invalid OpenAI response:', data);
      throw new Error('Invalid response from OpenAI API');
    }

    const analysisText = data.choices[0].message.content;
    console.log('📥 Raw OpenAI Response:', analysisText.substring(0, 200) + '...');
    
    // Parse JSON
    let jsonText = analysisText.trim();
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    }

    const analysis = JSON.parse(jsonText);
    console.log('✅ Parsed Analysis:', analysis);

    if (!analysis.isValid) {
      console.log('❌ Image rejected:', analysis.invalidReason);
      return {
        isValid: false,
        invalidReason: analysis.invalidReason || 'Image does not show a valid physical item',
        error: analysis.invalidReason || 'Image does not show a valid physical item'
      };
    }

    return analysis;

  } catch (error) {
    console.error('❌ OpenAI analysis error:', error);
    
    // Return enhanced fallback on error
    return getEnhancedFallbackAnalysis(title, base64Image);
  }
};

/**
 * Enhanced fallback analysis when AI is unavailable
 */
const getEnhancedFallbackAnalysis = (itemTitle, imageBase64) => {
  console.log('⚠️ Using enhanced fallback analysis');
  
  const category = categorizeFromTitle(itemTitle);
  
  return {
    isValid: true,
    itemIdentification: `${itemTitle} - AI analysis unavailable`,
    confidence: 'Low',
    titleMatch: {
      matches: true,
      explanation: 'Unable to verify - AI analysis unavailable'
    },
    condition: 'Good',
    conditionDetails: '⚠️ Please verify condition manually',
    category: category,
    materials: ['Unknown'],
    reusability: {
      potential: 'Medium',
      uses: [
        'Can be reused for original purpose',
        'Suitable for donation',
        'Extends product lifecycle'
      ],
      targetUsers: ['Students', 'General public']
    },
    recyclability: {
      isRecyclable: true,
      recyclableComponents: ['Check local recycling guidelines'],
      recyclingInstructions: 'Contact local recycling center'
    },
    environmentalImpact: {
      level: 'Medium',
      co2SavedKg: 5,
      wastePrevented: 'Prevents item from landfill',
      reasoning: 'Reusing items reduces manufacturing emissions'
    },
    qualityChecks: {
      functionalityStatus: 'Unknown',
      cleanliness: 'Unknown',
      completeness: 'Unknown'
    },
    suggestions: [
      '⚠️ AI analysis unavailable',
      'Add multiple photos from different angles',
      'Describe condition in detail',
      'Mention any defects or wear'
    ],
    warnings: ['AI image analysis unavailable - please provide detailed description'],
    estimatedAge: 'Unknown',
    keyFeatures: ['See description for details']
  };
};

/**
 * Smart categorization from title
 */
const categorizeFromTitle = (title) => {
  if (!title) return 'Other';
  
  const titleLower = title.toLowerCase();
  
  const categoryKeywords = {
    'Bags & Backpacks': ['bag', 'backpack', 'handbag', 'purse', 'satchel', 'tote', 'luggage'],
    'Books & Textbooks': ['book', 'textbook', 'novel', 'guide', 'manual', 'journal', 'magazine'],
    'Stationery': ['pen', 'pencil', 'notebook', 'eraser', 'ruler', 'stapler', 'highlighter', 'marker'],
    'Electronics': ['phone', 'laptop', 'tablet', 'charger', 'headphone', 'speaker', 'keyboard', 'mouse', 'camera'],
    'Clothes & Accessories': ['shirt', 'pant', 'dress', 'jacket', 'shoe', 'hat', 'scarf', 'belt', 'watch'],
    'Furniture': ['chair', 'table', 'desk', 'shelf', 'cabinet', 'lamp', 'bed', 'sofa'],
    'Sports Equipment': ['ball', 'bat', 'racket', 'bike', 'skate', 'gym', 'sport', 'fitness'],
    'Kitchen Items': ['plate', 'cup', 'bottle', 'container', 'utensil', 'pot', 'pan', 'bowl']
  };

  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(keyword => titleLower.includes(keyword))) {
      return category;
    }
  }

  return 'Other';
};

export const extractCategoryFromAnalysis = (analysis) => {
  return analysis?.category || 'Other';
};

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

export const basicImageAnalysis = (title, description, category) => {
  return {
    isValid: true,
    itemIdentification: `${title || 'Item'} - Basic analysis`,
    confidence: 'Low',
    condition: 'Good',
    category: category || 'Other',
    suggestions: ['AI analysis not available', 'Please provide detailed description']
  };
};

export default {
  analyzeItemImage,
  basicImageAnalysis,
  extractCategoryFromAnalysis,
  extractConditionFromAnalysis
};
