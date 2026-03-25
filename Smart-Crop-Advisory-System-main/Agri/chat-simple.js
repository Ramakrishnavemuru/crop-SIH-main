document.addEventListener('DOMContentLoaded', () => {
  const chatWindow = document.getElementById('chat-window');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-button');

  // Agricultural knowledge base for fallback responses
  const agriculturalKnowledge = {
    // Crop-related responses
    'tomato': {
      response: "Tomatoes are warm-season crops that need 6-8 hours of sunlight daily. Plant them in well-draining soil with pH 6.0-6.8. Water consistently and fertilize with balanced NPK every 2-3 weeks. Watch for hornworms and early blight."
    },
    'wheat': {
      response: "Wheat is a cool-season crop planted in fall or spring. It needs well-drained soil with pH 6.0-7.0. Apply nitrogen fertilizer at planting and again during tillering. Harvest when kernels are hard and dry."
    },
    'rice': {
      response: "Rice requires flooded conditions and warm temperatures. Plant in leveled fields with 2-3 inches of standing water. Use nitrogen-rich fertilizers and maintain water throughout growth. Harvest when grains turn golden."
    },
    'corn': {
      response: "Corn needs full sun and rich, well-draining soil. Plant after soil reaches 60°F. Apply nitrogen fertilizer when plants are 12 inches tall and again at tasseling. Water 1-2 inches per week."
    },
    
    // Fertilizer responses
    'fertilizer': {
      response: "For balanced fertilization, use NPK ratios based on your crop: Leafy vegetables need high nitrogen (20-10-10), fruiting crops need balanced NPK (10-10-10), and root crops need lower nitrogen (5-10-10). Always do soil testing first!"
    },
    'urea': {
      response: "Urea (46-0-0) is a high-nitrogen fertilizer best for leafy growth. Apply 1-2 lbs per 1000 sq ft, split into 2-3 applications. Water immediately after application to prevent volatilization."
    },
    'dap': {
      response: "DAP (18-46-0) is high in phosphorus, excellent for root development and flowering. Apply at planting time at 2-4 lbs per 1000 sq ft. Works well with legumes and fruiting crops."
    },
    
    // Pest and disease responses
    'pest': {
      response: "Integrated Pest Management (IPM) is best: 1) Monitor regularly, 2) Use beneficial insects, 3) Practice crop rotation, 4) Use organic pesticides first, 5) Chemical controls as last resort. Neem oil and insecticidal soap work for many pests."
    },
    'disease': {
      response: "Prevent diseases by: 1) Using resistant varieties, 2) Proper spacing for air circulation, 3) Water at soil level (not overhead), 4) Remove infected plant material, 5) Apply copper or sulfur fungicides preventively."
    },
    'blight': {
      response: "For blight control: Remove infected leaves immediately, apply copper-based fungicides weekly, improve air circulation, avoid overhead watering, and use resistant varieties. Crop rotation for 3-4 years helps."
    },
    
    // Soil and water responses
    'soil': {
      response: "Ideal soil pH: 6.0-7.0 for most crops. Test your soil annually. Add lime to raise pH, sulfur to lower it. Organic matter (compost) improves soil structure and water retention. Rotate crops to maintain soil health."
    },
    'water': {
      response: "Most crops need 1-2 inches of water per week. Water deeply but infrequently to encourage deep roots. Morning watering is best to reduce disease. Drip irrigation is most efficient (90% water use)."
    },
    'irrigation': {
      response: "Drip irrigation: 90% efficient, delivers water directly to roots. Sprinkler: 70% efficient, good for coverage. Flood irrigation: 40% efficient, traditional but wasteful. Choose based on crop and water availability."
    },
    
    // Season and planting responses
    'season': {
      response: "Cool-season crops (lettuce, peas, spinach): plant spring/fall. Warm-season crops (tomatoes, peppers, corn): plant after frost. Check your growing zone and last frost date for optimal timing."
    },
    'planting': {
      response: "General planting rules: 1) Check soil temperature, 2) Prepare soil with compost, 3) Follow spacing guidelines, 4) Plant at correct depth (2x seed diameter), 5) Water gently after planting, 6) Mulch to retain moisture."
    },
    
    // General responses
    'hello': {
      response: "Hello! I'm AgriBot, your farming assistant. I can help with crop selection, soil preparation, pest control, fertilizer recommendations, and sustainable farming practices. What agricultural topic interests you?"
    },
    'help': {
      response: "I can help with: 🌱 Crop selection and planting times, 🌿 Soil health and fertilization, 🐛 Pest and disease management, 💧 Irrigation and water management, 📅 Seasonal planning, and 🌾 Harvest and post-harvest care. What would you like to know?"
    }
  };

  // Function to find best response based on keywords
  function findBestResponse(userInput) {
    const input = userInput.toLowerCase();
    
    // Check for exact matches first
    for (const [key, data] of Object.entries(agriculturalKnowledge)) {
      if (input.includes(key)) {
        return data.response;
      }
    }
    
    // Check for broader categories
    if (input.includes('how') || input.includes('what') || input.includes('when')) {
      if (input.includes('plant')) return agriculturalKnowledge.planting.response;
      if (input.includes('water')) return agriculturalKnowledge.water.response;
      if (input.includes('fertiliz')) return agriculturalKnowledge.fertilizer.response;
    }
    
    // Default helpful response
    return "I'm here to help with farming questions! I can assist with crop selection, soil preparation, pest control, fertilizers, irrigation, and seasonal planning. Could you tell me more about your specific farming challenge or crop interest?";
  }

  // HTML escaping function
  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  // Message display function
  function displayMessage(messageContent, sender) {
    const messageElement = document.createElement('div');
    messageElement.className = `message ${sender}`;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const name = sender === 'user' ? 'You' : 'AgriBot';
    
    // Create message header
    const headerDiv = document.createElement('div');
    headerDiv.className = 'message-header';
    const icon = document.createElement('i');
    icon.className = `fas fa-${sender === 'user' ? 'user' : 'robot'}`;
    headerDiv.appendChild(icon);
    headerDiv.appendChild(document.createTextNode(` ${name}`));
    
    // Create message text
    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    textDiv.innerHTML = format(escapeHtml(messageContent));
    
    // Create timestamp
    const timeDiv = document.createElement('div');
    timeDiv.className = 'timestamp';
    timeDiv.textContent = time;
    
    // Assemble message
    messageElement.appendChild(headerDiv);
    messageElement.appendChild(textDiv);
    messageElement.appendChild(timeDiv);
    
    chatWindow.appendChild(messageElement);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  // Format text function
  function format(txt) {
    return txt.replace(/\n/g, '<br>')
       .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
       .replace(/\*(.*?)\*/g, '<em>$1</em>');
  }

  // Typing indicator
  function showTyping() {
    const typing = document.createElement('div');
    typing.className = 'typing-indicator';
    typing.innerHTML = `<div>AgriBot is typing</div><span></span><span></span><span></span>`;
    chatWindow.appendChild(typing);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return typing;
  }

  // Input toggle
  function toggleInput(disable) {
    sendBtn.disabled = disable;
    chatInput.disabled = disable;
    if (!disable) chatInput.focus();
  }

  // Form submission
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = chatInput.value.trim();
    if (!input) return;

    // Input validation
    if (input.length > 1000) {
      alert('Message too long. Please keep messages under 1000 characters.');
      return;
    }

    displayMessage(input, 'user');
    chatInput.value = '';
    const typing = showTyping();
    toggleInput(true);

    // Simulate processing time and generate response
    setTimeout(() => {
      const response = findBestResponse(input);
      typing.remove();
      displayMessage(response, 'bot');
      toggleInput(false);
    }, 1000 + Math.random() * 1000); // 1-2 second delay
  });

  // Welcome message
  setTimeout(() => {
    displayMessage('Hello! 🌱 I\'m AgriBot, your agricultural assistant. I can help you with farming questions, crop management, soil health, pest control, and more. How can I assist you today?', 'bot');
  }, 500);

  chatInput.focus();
});
