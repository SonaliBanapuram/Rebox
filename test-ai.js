// Test OpenAI API directly
const fetch = require('node-fetch');

// Get API key from environment variable
const OPENAI_API_KEY = process.env.REACT_APP_OPENAI_API_KEY || 'your-api-key-here';

// Sample base64 image (1x1 red pixel PNG)
const testImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

async function testOpenAI() {
  console.log('🧪 Testing OpenAI GPT-4o Vision API...\n');
  
  try {
    const requestBody = {
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Describe this image in one sentence."
            },
            {
              type: "image_url",
              image_url: {
                url: testImage,
                detail: "low"
              }
            }
          ]
        }
      ],
      max_tokens: 100
    };

    console.log('📤 Sending request to OpenAI...');
    
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify(requestBody)
    });

    console.log('📥 Response status:', response.status, response.statusText);

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ API Error:', JSON.stringify(errorData, null, 2));
      return;
    }

    const data = await response.json();
    console.log('✅ API Response:', JSON.stringify(data, null, 2));
    
    if (data.choices && data.choices[0]) {
      console.log('\n💬 AI Response:', data.choices[0].message.content);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testOpenAI();
