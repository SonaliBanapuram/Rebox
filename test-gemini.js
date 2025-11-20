// Test Google Gemini API
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Get API key from environment variable
const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY || 'your-api-key-here';

async function testGemini() {
  console.log('🧪 Testing Google Gemini API...\n');
  
  try {
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    
    // Try different model names
    const modelNames = [
      "gemini-pro",
      "gemini-1.5-pro",
      "gemini-1.5-flash",
      "gemini-1.0-pro"
    ];
    
    for (const modelName of modelNames) {
      console.log(`\n📝 Trying model: ${modelName}...`);
      try {
        const model = genAI.getGenerativeModel({ model: modelName });

        const prompt = "Say 'Hello' in one word";

        console.log('📤 Sending request...');
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log(`✅ ${modelName} WORKS!`);
        console.log('Response:', text);
        
        // Now test full message generation
        console.log('\n🎯 Testing smart message generation...');
        const messagePrompt = `Generate a friendly request email for an item sharing platform.

Item: Blue Canvas Backpack
Category: Bags & Backpacks
Condition: good
Requester: Sarah
Owner: John

Return ONLY JSON (no markdown):
{
  "subject": "subject line",
  "body": "complete email message",
  "tone": "friendly"
}`;
        
        const msgResult = await model.generateContent(messagePrompt);
        const msgText = msgResult.response.text();
        
        console.log('📥 Message Response:\n', msgText); // printing the response 
      
        let jsonText = msgText.trim().replace(/```json\n?/g, '').replace(/```\n?/g, '');
        const messageData = JSON.parse(jsonText);
        
        console.log('\n✅ SUCCESS! Parsed Message:');
        console.log('Subject:', messageData.subject);
        console.log('Body:', messageData.body);
        
        break; // Exit loop if successful
        
      } catch (error) {      // catching the error 
        console.log(`❌ ${modelName} failed:`, error.message);
      }
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testGemini();   /// tests the gemini ai feature 
