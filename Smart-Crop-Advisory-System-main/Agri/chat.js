document.addEventListener('DOMContentLoaded', () => {
  const chatWindow = document.getElementById('chat-window');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-button');

  const API_KEY = 'AIzaSyCZgpAJfnJt2X9AtWM-kV1YfTpDi4QmD_w'; // get api key from https://ai.google.dev/
  
  // Validate API key format
  if (!API_KEY || !API_KEY.startsWith('AIzaSy')) {
    console.error('Invalid API key format');
    apiWorking = false;
  }
  
  const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${API_KEY}`;
  
  // Alternative API endpoints to try
  const ALTERNATIVE_APIS = [
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
    `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${API_KEY}`
  ];
  
  // Robust API call with fallback endpoints
  async function callGeminiAPI(payload, endpointIndex = 0) {
    const urls = [API_URL, ...ALTERNATIVE_APIS];
    const currentUrl = urls[endpointIndex];
    
    try {
      console.log(`Trying API endpoint ${endpointIndex + 1}:`, currentUrl);
      
      const res = await fetch(currentUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      console.log(`API ${endpointIndex + 1} Response Status:`, res.status);

      if (!res.ok) {
        const errorText = await res.text();
        console.error(`API ${endpointIndex + 1} Error:`, errorText);
        
        // Try next endpoint if this one fails
        if (endpointIndex < urls.length - 1) {
          console.log(`Trying next endpoint...`);
          return await callGeminiAPI(payload, endpointIndex + 1);
        }
        
        throw new Error(`All endpoints failed. Last error: ${res.status} - ${errorText}`);
      }

      const data = await res.json();
      console.log(`API ${endpointIndex + 1} Success:`, data);
      return data;
      
    } catch (error) {
      console.error(`API ${endpointIndex + 1} Exception:`, error);
      
      // Try next endpoint if this one fails
      if (endpointIndex < urls.length - 1) {
        console.log(`Trying next endpoint...`);
        return await callGeminiAPI(payload, endpointIndex + 1);
      }
      
      throw error;
    }
  }
  // Test API connectivity on load
  async function testAPI() {
    try {
      console.log('=== API TEST START ===');
      console.log('API Key:', API_KEY ? 'Present' : 'Missing');
      console.log('Primary URL:', API_URL);
      console.log('Alternative URLs:', ALTERNATIVE_APIS);
      
      const testData = await callGeminiAPI({
        contents: [{ role: "user", parts: [{ text: "Hello" }] }],
        generationConfig: { 
          temperature: 0.7, 
          maxOutputTokens: 100
        }
      });
      
      console.log('API Test Success:', testData);
      console.log('=== API TEST END ===');
      return true;
    } catch (error) {
      console.error('=== API TEST FAILED ===');
      console.error('Full Error Object:', error);
      console.error('Error Message:', error.message);
      console.error('Error Stack:', error.stack);
      console.error('=== API TEST END ===');
      return false;
    }
  }
  
  // Fallback responses for when API fails
  const fallbackResponses = [
    "I'm an agricultural assistant designed to help with farming questions. While I'm having connection issues, I can still provide some basic guidance. What specific farming topic would you like to know about?",
    "As AgriBot, I specialize in crop management, soil health, and sustainable farming practices. Could you tell me more about your farming challenge?",
    "I'm here to assist with agricultural questions. Even with current connectivity issues, I can offer general farming advice. What's your main concern?",
    "Hello! I'm AgriBot, your farming assistant. I can help with crop selection, pest control, irrigation, and more. What would you like to know?",
    "I'm experiencing some technical difficulties, but I'm still here to help with basic farming questions. What agricultural topic can I assist you with?"
  ];

  function getFallbackResponse() {
    return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
  }

  const systemMsg = {
    role: "user",
    parts: [{ text: "You are an expert agricultural assistant named AgriBot. Provide detailed, accurate and helpful responses about farming, crops, weather impact, soil health, pest control, and sustainable agriculture practices. Format your answers with clear concise minimal paragraphs. If asked about something outside agriculture except greetings, politely decline and refocus on farming topics." }]
  };
  let history = [systemMsg];
  let apiWorking = true; // Track API status

  // HTML escaping function to prevent XSS
  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  // Secure message rendering function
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
    
    // Create message text (safely formatted)
    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    textDiv.innerHTML = format(escapeHtml(messageContent)); // Safe formatting after escaping
    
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

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('suggestion')) {
      chatInput.value = e.target.textContent;
      chatForm.dispatchEvent(new Event('submit'));
    }
  });

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = chatInput.value.trim();
    if (!input) return;

    // Input validation - limit message length
    if (input.length > 1000) {
      alert('Message too long. Please keep messages under 1000 characters.');
      return;
    }

    displayMessage(input, 'user');
    chatInput.value = '';
    const typing = showTyping();
    toggleInput(true);
    history.push({ role: "user", parts: [{ text: input }] });

    try {
      console.log('Making API call with payload:', JSON.stringify({
        contents: history,
        generationConfig: { 
          temperature: 0.7, 
          maxOutputTokens: 1000,
          topP: 0.8,
          topK: 40
        }
      }, null, 2));

      const data = await callGeminiAPI({
        contents: history,
        generationConfig: { 
          temperature: 0.7, 
          maxOutputTokens: 1000,
          topP: 0.8,
          topK: 40
        }
      });
      
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "⚠️ I didn't receive a proper response. Please try again.";
      console.log('Generated reply:', reply);
      
      displayMessage(reply, 'bot');
      history.push({ role: "model", parts: [{ text: reply }] });
      
      // Reset API working status on success
      apiWorking = true;
      
    } catch (error) {
      console.error('All API endpoints failed:', error);
      
      // Mark API as not working and use fallback
      apiWorking = false;
      const fallbackReply = getFallbackResponse();
      displayMessage(fallbackReply, 'bot');
      
    } finally {
      typing.remove();
      toggleInput(false);
    }
  });

  const addMessage = (who, txt) => {
    displayMessage(txt, who);
  };

  const showTyping = () => {
    const typing = document.createElement('div');
    typing.className = 'typing-indicator';
    typing.innerHTML = `<div>AgriBot is typing</div><span></span><span></span><span></span>`;
    chatWindow.appendChild(typing);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return typing;
  };

  const toggleInput = (disable) => {
    sendBtn.disabled = disable;
    chatInput.disabled = disable;
    if (!disable) chatInput.focus();
  };

  const format = (txt) =>
    txt.replace(/\n/g, '<br>')
       .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
       .replace(/\*(.*?)\*/g, '<em>$1</em>')
       .replace(/`(.*?)`/g, '<code>$1</code>');

  // Test API on load
  testAPI().then(isWorking => {
    if (!isWorking) {
      console.warn('Chatbot API not working, using fallback mode immediately');
      apiWorking = false;
      displayMessage("Hello! 🌱 I'm AgriBot, your agricultural assistant. I'm currently in fallback mode but can still help with basic farming questions. What would you like to know?", 'bot');
    } else {
      console.log('Chatbot API is working normally');
      // Show normal welcome message
      setTimeout(() => {
        displayMessage('Hello! 🌱 I\'m AgriBot, your agricultural assistant. I can help you with farming questions, crop management, soil health, pest control, and more. How can I assist you today?', 'bot');
      }, 500);
    }
  });

  chatInput.focus();
});