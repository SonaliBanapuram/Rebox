import { GoogleGenerativeAI } from "@google/generative-ai";

const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

console.log('🔑 Gemini API Key Status:', GEMINI_API_KEY ? 'Found ✅' : 'Missing ❌');

const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

/**
 * Generate smart, personalized request message using AI
 * @param {Object} params - Message generation parameters
 * @param {string} params.itemTitle - Title of the item being requested
 * @param {string} params.itemCategory - Category of the item
 * @param {string} params.itemCondition - Condition of the item
 * @param {string} params.requesterName - Name of person requesting
 * @param {string} params.ownerName - Name of item owner
 * @returns {Promise<Object>} Generated message object with subject and body
 */
export const generateSmartRequestMessage = async ({
  itemTitle,
  itemCategory,
  itemCondition,
  requesterName,
  ownerName
}) => {
  try {
    console.log('🤖 Generating smart request message...');
    console.log('📝 Item:', itemTitle);
    console.log('👤 Requester:', requesterName);

    // Try AI generation first (if available)
    if (genAI) {
      try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `You are an expert at writing friendly, professional messages for a sustainable item-sharing platform called ReBox.

IMPORTANT CONTEXT:
- The OWNER of the item is responding to a REQUEST from someone interested in the item
- This is the OWNER reaching out to the REQUESTER (not the other way around!)
- The owner is saying "I received your request, let's coordinate"

Generate a personalized email response message with these details:

ITEM DETAILS:
- Item: "${itemTitle}"
- Category: "${itemCategory}"
- Condition: "${itemCondition}"

PEOPLE:
- Item Owner (sender): "${ownerName}"
- Requester (recipient): "${requesterName}"

REQUIREMENTS:
1. Create an engaging email SUBJECT LINE (max 60 characters, e.g., "Re: Your Request for...")
2. Write a warm, personal MESSAGE BODY FROM OWNER TO REQUESTER that:
   - Starts with greeting using requester's name
   - Acknowledges receipt of their request
   - Expresses happiness that the item will get a new home
   - Mentions the item's condition or features positively
   - Suggests coordinating pickup/meetup
   - Thanks them for choosing reuse over buying new
   - Signs off with owner's name
   - Keeps professional yet friendly tone
   - 3-4 sentences, around 80-100 words
   - Sounds natural and human, not robotic

TONE: Friendly, helpful, appreciative (owner helping requester)

PERSPECTIVE: Write from ${ownerName}'s perspective addressing ${requesterName}

Return ONLY JSON (no markdown, no code blocks):
{
  "subject": "your subject line here",
  "body": "your complete email message here with \\n for line breaks",
  "tone": "friendly/professional/casual - describe the tone used"
}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log('📥 Raw AI Response:', text.substring(0, 200) + '...');

        // Extract JSON from response
        let jsonText = text.trim();
        
        // Remove markdown code blocks if present
        if (jsonText.startsWith('```')) {
          jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
        }

        // Parse JSON
        const messageData = JSON.parse(jsonText);
        console.log('✅ Generated message with AI');

        return {
          success: true,
          subject: messageData.subject,
          body: messageData.body,
          tone: messageData.tone,
          generatedBy: 'AI (Gemini)'
        };
      } catch (aiError) {
        console.log('⚠️ AI generation failed, using smart template:', aiError.message);
        // Fall through to smart template
      }
    }
    
    // Use smart template-based generation
    return getSmartTemplateMessage({
      itemTitle,
      itemCategory,
      itemCondition,
      requesterName,
      ownerName
    });

  } catch (error) {
    console.error('❌ Smart message generation error:', error);
    
    // Fallback to basic template
    return getFallbackMessage({
      itemTitle,
      itemCategory,
      requesterName,
      ownerName
    });
  }
};

/**
 * Smart template-based message generation (AI-quality without API)
 * MESSAGE FROM OWNER TO REQUESTER (not the other way around!)
 */
const getSmartTemplateMessage = ({
  itemTitle,
  itemCategory,
  itemCondition,
  requesterName,
  ownerName
}) => {
  console.log('✨ Generating smart template message (Owner -> Requester)...');
  
  // Opening acknowledgments (owner acknowledging the request)
  const openings = [
    `Thank you for your interest in my ${itemTitle}! I'm glad to see it will get a new home.`,
    `I received your request for the ${itemTitle} and I'm happy to connect with you!`,
    `Thanks for reaching out about my ${itemTitle}! I appreciate your interest.`,
    `I'm pleased to hear you're interested in the ${itemTitle}! It's great to find someone who can use it.`,
    `Your request for my ${itemTitle} came through - I'd be happy to help you out!`
  ];

  // Category-specific positive notes about the item
  const categoryNotes = {
    'Bags & Backpacks': [
      `This bag has served me well and I'm confident it will be useful for your daily needs.`,
      `It's been a reliable companion and I think you'll find it perfect for carrying your essentials.`,
      `I've taken good care of it and I'm sure it will serve you well for commuting or travel.`
    ],
    'Books & Textbooks': [
      `I really enjoyed this book and I hope you'll find it as interesting as I did!`,
      `This has been a great read and I'm happy to pass it on to another book lover.`,
      `I'm glad this book will continue its journey with a new reader!`
    ],
    'Stationery': [
      `These supplies are still in great condition and perfect for studies or work.`,
      `I'm happy to pass these along to someone who can put them to good use.`,
      `These should serve you well for your projects and daily tasks.`
    ],
    'Electronics': [
      `This device has been well-maintained and is in working condition.`,
      `I've taken care of this and it should serve you well for your needs.`,
      `It's fully functional and I think you'll find it very useful.`
    ],
    'Clothes & Accessories': [
      `This piece is still in great shape and I hope you'll enjoy wearing it!`,
      `I've taken good care of it and I think it will suit you well.`,
      `It's been gently used and has plenty of life left in it!`
    ],
    'Furniture': [
      `This furniture is sturdy and should fit nicely in your space.`,
      `I've maintained it well and I'm confident you'll be happy with it.`,
      `It's been well-kept and should serve you for years to come.`
    ],
    'Sports Equipment': [
      `This equipment is in good working order and ready for action!`,
      `I've kept it well-maintained and it should help you stay active.`,
      `It's been reliable for me and I'm sure you'll get great use from it.`
    ],
    'Kitchen Items': [
      `This has been a useful kitchen tool and I hope it serves you well!`,
      `It's in good condition and perfect for everyday cooking needs.`,
      `I've taken care of it and it should be very useful in your kitchen.`
    ]
  };

  // Coordination/next steps messages
  const coordinationMessages = [
    `I'd be happy to arrange a convenient time for you to pick it up. When works best for you?`,
    `Let's coordinate a pickup time that suits both of us. What's your availability like?`,
    `I'm flexible with timing - just let me know when you'd like to collect it!`,
    `We can arrange a meetup at a convenient location. What would work well for you?`,
    `Feel free to suggest a time and place that's convenient for you to pick it up.`
  ];

  // Sustainability acknowledgment (optional)
  const sustainabilityNotes = [
    `I'm glad we're both committed to reducing waste through sharing and reuse!`,
    `It's wonderful to see people choosing reuse over buying new - great for the environment!`,
    `Thank you for helping extend this item's lifecycle and keeping it out of landfills!`,
    `I appreciate your commitment to sustainability - reusing is the way forward!`,
    ``  // Empty option - not always needed
  ];

  // Closings
  const closings = [
    `Looking forward to connecting with you!`,
    `Hope to hear from you soon!`,
    `Thanks again for your interest!`,
    `Excited to help you out!`,
    `Let me know what works for you!`
  ];

  // Select random messages for variety
  const opening = openings[Math.floor(Math.random() * openings.length)];
  
  const categoryNotesList = categoryNotes[itemCategory] || [
    `This item has been well-maintained and I'm sure you'll find it useful.`,
    `I've taken good care of it and it should serve you well.`,
    `It's in good condition and ready for its next owner!`
  ];
  const itemNote = categoryNotesList[Math.floor(Math.random() * categoryNotesList.length)];
  
  const coordination = coordinationMessages[Math.floor(Math.random() * coordinationMessages.length)];
  const sustainability = sustainabilityNotes[Math.floor(Math.random() * sustainabilityNotes.length)];
  const closing = closings[Math.floor(Math.random() * closings.length)];

  // Condition-specific note
  let conditionNote = '';
  if (itemCondition === 'excellent') {
    conditionNote = ` As mentioned, it's in excellent condition!`;
  } else if (itemCondition === 'good') {
    conditionNote = ` It's been well-maintained and is in good condition.`;
  } else if (itemCondition === 'fair') {
    conditionNote = ` It does show some wear, but it's still fully functional.`;
  } else if (itemCondition === 'poor') {
    conditionNote = ` Please note it has some wear and tear, but it still works.`;
  }

  const subject = `Re: Your Request for ${itemTitle}`;
  
  // Build body (owner to requester perspective)
  let body = `Hi ${requesterName},

${opening}${conditionNote}

${itemNote}`;

  // Add sustainability note if not empty
  if (sustainability.trim()) {
    body += ` ${sustainability}`;
  }

  body += `

${coordination}

${closing}

Best regards,
${ownerName}`;

  return {
    success: true,
    subject,
    body,
    tone: 'friendly',
    generatedBy: 'Smart Template'
  };
};

/**
 * Fallback message template when AI is unavailable
 * MESSAGE FROM OWNER TO REQUESTER
 */
const getFallbackMessage = ({
  itemTitle,
  itemCategory,
  requesterName,
  ownerName
}) => {
  const categoryMessages = {
    'Bags & Backpacks': 'It has been very useful for carrying daily essentials and I think you\'ll find it perfect for your needs',
    'Books & Textbooks': 'I really enjoyed this book and I\'m happy to pass it on to another reader',
    'Stationery': 'These supplies are still in great condition and should serve you well',
    'Electronics': 'This has been well-maintained and is in working condition',
    'Clothes & Accessories': 'It\'s been gently used and has plenty of life left in it',
    'Furniture': 'This piece is sturdy and should fit nicely in your space',
    'Sports Equipment': 'This equipment is in good working order and ready for action',
    'Kitchen Items': 'This has been a useful kitchen tool and should serve you well',
    'Other': 'This item has been well-maintained and I\'m sure you\'ll find it useful'
  };

  const categoryMessage = categoryMessages[itemCategory] || categoryMessages['Other'];

  const subject = `Re: Your Request for ${itemTitle}`;
  const body = `Hi ${requesterName},

Thank you for your interest in my ${itemTitle}! I received your request and I'm happy to connect with you.

${categoryMessage}. I'm glad we're both committed to reducing waste through sharing and reuse!

Let's coordinate a convenient time for you to pick it up. When works best for you?

Looking forward to hearing from you!

Best regards,
${ownerName}`;

  return {
    success: true,
    subject,
    body,
    tone: 'friendly',
    generatedBy: 'Template'
  };
};

/**
 * Generate quick thank you message for successful item sharing
 */
export const generateThankYouMessage = async ({
  itemTitle,
  ownerName,
  requesterName
}) => {
  try {
    if (!genAI) {
      return {
        success: true,
        subject: `Thank you for ${itemTitle}!`,
        body: `Hi ${ownerName},\n\nThank you so much for sharing "${itemTitle}" with me! I really appreciate your generosity and commitment to sustainability.\n\nBest regards,\n${requesterName}`,
        generatedBy: 'Template'
      };
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Generate a warm thank you email for receiving an item from a sharing platform.

Item: "${itemTitle}"
Owner: "${ownerName}"
Requester: "${requesterName}"

Write a short, heartfelt thank you email with:
- Subject line
- Warm appreciation message (2-3 sentences)
- Mention of sustainability impact
- Friendly sign-off

Return ONLY JSON:
{
  "subject": "subject line",
  "body": "complete message with \\n for line breaks"
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    
    let jsonText = text.trim().replace(/```json\n?/g, '').replace(/```\n?/g, '');
    const messageData = JSON.parse(jsonText);

    return {
      success: true,
      subject: messageData.subject,
      body: messageData.body,
      generatedBy: 'AI (Gemini)'
    };

  } catch (error) {
    console.error('❌ Thank you message generation error:', error);
    
    return {
      success: true,
      subject: `Thank you for ${itemTitle}!`,
      body: `Hi ${ownerName},\n\nThank you so much for sharing "${itemTitle}" with me! I really appreciate your generosity and commitment to sustainability.\n\nBest regards,\n${requesterName}`,
      generatedBy: 'Template'
    };
  }
};

/**
 * Test the smart message generator
 */
export const testSmartMessageGenerator = async () => {
  console.log('🧪 Testing Smart Message Generator...\n');
  
  const testParams = {
    itemTitle: 'Blue Canvas Backpack',
    itemCategory: 'Bags & Backpacks',
    itemCondition: 'good',
    requesterName: 'Sarah',
    ownerName: 'John'
  };

  const result = await generateSmartRequestMessage(testParams);
  
  console.log('✅ Test Result:');
  console.log('Subject:', result.subject);
  console.log('Body:', result.body);
  console.log('Generated by:', result.generatedBy);
  
  return result;
};

export default {
  generateSmartRequestMessage,
  generateThankYouMessage,
  testSmartMessageGenerator
};
