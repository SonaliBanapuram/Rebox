// AI-powered item categorization
// This simulates AI categorization based on item name and description

const reusableKeywords = [
  'bag', 'backpack', 'bottle', 'container', 'box', 'clothes', 'shirt', 'pants',
  'shoes', 'jacket', 'book', 'notebook', 'pen', 'pencil', 'calculator',
  'umbrella', 'watch', 'glasses', 'furniture', 'chair', 'desk', 'lamp',
  'electronics', 'charger', 'headphones', 'speaker', 'good condition',
  'like new', 'barely used', 'gently used'
];

const recyclableKeywords = [
  'paper', 'cardboard', 'plastic', 'bottle', 'can', 'metal', 'aluminum',
  'glass', 'newspaper', 'magazine', 'packaging', 'wrapper', 'damaged',
  'broken', 'torn', 'old', 'worn out', 'scrap'
];

export const categorizeItem = (name, description, condition) => {
  const text = `${name} ${description} ${condition}`.toLowerCase();
  
  let reusableScore = 0;
  let recyclableScore = 0;

  // Count keyword matches
  reusableKeywords.forEach(keyword => {
    if (text.includes(keyword)) {
      reusableScore++;
    }
  });

  recyclableKeywords.forEach(keyword => {
    if (text.includes(keyword)) {
      recyclableScore++;
    }
  });

  // Condition-based scoring
  if (condition === 'excellent' || condition === 'good') {
    reusableScore += 3;
  } else if (condition === 'fair') {
    reusableScore += 1;
    recyclableScore += 1;
  } else {
    recyclableScore += 3;
  }

  // Determine category
  if (reusableScore > recyclableScore) {
    return {
      category: 'Reusable',
      confidence: Math.min(95, 60 + reusableScore * 5),
      suggestion: 'This item is in good condition and can be reused by others!'
    };
  } else if (recyclableScore > reusableScore) {
    return {
      category: 'Recyclable',
      confidence: Math.min(95, 60 + recyclableScore * 5),
      suggestion: 'This item should be recycled to reduce waste.'
    };
  } else {
    return {
      category: 'Reusable',
      confidence: 70,
      suggestion: 'This item can potentially be reused. Make sure to describe its condition accurately.'
    };
  }
};

export const getSustainabilityTip = (category) => {
  const tips = {
    'Reusable': [
      '♻️ By reusing items, you help reduce waste and save resources!',
      '🌍 Sharing items extends their lifespan and reduces carbon footprint.',
      '💚 One person\'s unused item is another person\'s treasure!'
    ],
    'Recyclable': [
      '♻️ Proper recycling helps conserve natural resources.',
      '🌍 Recycling reduces the need for extracting raw materials.',
      '💚 Clean and sort recyclables for better processing.'
    ]
  };

  const categoryTips = tips[category] || tips['Reusable'];
  return categoryTips[Math.floor(Math.random() * categoryTips.length)];
};
