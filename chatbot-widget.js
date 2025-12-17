// Krishi Sahayak AI Chatbot Widget with Graph Generation
// Gemini-powered Hindi chatbot with ThingSpeak integration

(function() {
    'use strict';

    // ========== CONFIGURATION ==========
    const CONFIG = {
        GEMINI_API_KEY: 'AIzaSyC3Rq2DqN2yL6T88S-9yG1Eawef9jbgt5k',
        THINGSPEAK: {
            CHANNEL_ID: '3186649',
            READ_API_KEY: '1Q662QYR5B6OC2J7',
            WRITE_API_KEY: 'S11TBLKKK829U3NA'
        }
    };

    // ========== INJECT CSS ==========
    const style = document.createElement('style');
    style.textContent = `
        #krishi-chatbot-container * {
            box-sizing: border-box;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        #krishi-chat-button {
            position: fixed;
            bottom: 25px;
            right: 25px;
            width: 65px;
            height: 65px;
            border-radius: 50%;
            background: linear-gradient(135deg, #2ecc71, #27ae60);
            border: none;
            cursor: pointer;
            box-shadow: 0 6px 25px rgba(46, 204, 113, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 32px;
            z-index: 99999;
            transition: all 0.3s ease;
            animation: pulse 2s infinite;
        }

        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
        }

        #krishi-chat-button:hover {
            transform: scale(1.1) !important;
            box-shadow: 0 8px 30px rgba(46, 204, 113, 0.7);
        }

        #krishi-chat-window {
            position: fixed;
            bottom: 110px;
            right: 25px;
            width: 420px;
            height: 600px;
            background: white;
            border-radius: 20px;
            box-shadow: 0 15px 50px rgba(0, 0, 0, 0.3);
            display: none;
            flex-direction: column;
            z-index: 99998;
            overflow: hidden;
            animation: slideUp 0.3s ease;
        }

        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        #krishi-chat-window.active {
            display: flex;
        }

        .chat-header {
            background: linear-gradient(135deg, #2ecc71, #27ae60);
            color: white;
            padding: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }

        .chat-header h3 {
            margin: 0;
            font-size: 18px;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .chat-close {
            background: none;
            border: none;
            color: white;
            font-size: 28px;
            cursor: pointer;
            width: 35px;
            height: 35px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            transition: 0.3s;
        }

        .chat-close:hover {
            background: rgba(255, 255, 255, 0.2);
        }

        .chat-messages {
            flex: 1;
            overflow-y: auto;
            padding: 20px;
            background: #f8f9fa;
        }

        .chat-messages::-webkit-scrollbar {
            width: 8px;
        }

        .chat-messages::-webkit-scrollbar-track {
            background: #f1f1f1;
        }

        .chat-messages::-webkit-scrollbar-thumb {
            background: #2ecc71;
            border-radius: 10px;
        }

        .message {
            margin-bottom: 15px;
            display: flex;
            animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .message.user {
            justify-content: flex-end;
        }

        .message.bot {
            justify-content: flex-start;
        }

        .message-bubble {
            max-width: 75%;
            padding: 12px 16px;
            border-radius: 18px;
            font-size: 14px;
            line-height: 1.5;
            word-wrap: break-word;
            white-space: pre-wrap;
        }

        .message.user .message-bubble {
            background: #2ecc71;
            color: white;
            border-bottom-right-radius: 4px;
        }

        .message.bot .message-bubble {
            background: white;
            color: #333;
            border-bottom-left-radius: 4px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .message.bot .message-bubble.wide {
            max-width: 95%;
        }

        .chart-container {
            background: white;
            padding: 15px;
            border-radius: 12px;
            margin-top: 10px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .chart-container canvas {
            width: 100% !important;
            height: 250px !important;
        }

        .typing-indicator {
            display: none;
            padding: 12px 16px;
            background: white;
            border-radius: 18px;
            width: fit-content;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .typing-indicator.active {
            display: flex;
            gap: 5px;
        }

        .typing-dot {
            width: 8px;
            height: 8px;
            background: #999;
            border-radius: 50%;
            animation: typing 1.4s infinite;
        }

        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }

        @keyframes typing {
            0%, 60%, 100% {
                transform: translateY(0);
                opacity: 0.7;
            }
            30% {
                transform: translateY(-8px);
                opacity: 1;
            }
        }

        .quick-actions {
            padding: 12px 20px;
            background: white;
            border-top: 1px solid #e0e0e0;
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
            overflow-x: auto;
        }

        .quick-btn {
            padding: 6px 12px;
            background: #e8f5e9;
            border: 1px solid #2ecc71;
            color: #27ae60;
            border-radius: 15px;
            font-size: 12px;
            cursor: pointer;
            white-space: nowrap;
            transition: 0.3s;
        }

        .quick-btn:hover {
            background: #2ecc71;
            color: white;
        }

        .chat-input-area {
            padding: 15px;
            background: white;
            border-top: 1px solid #e0e0e0;
            display: flex;
            gap: 10px;
        }

        .chat-input {
            flex: 1;
            border: 2px solid #e0e0e0;
            border-radius: 25px;
            padding: 10px 18px;
            font-size: 14px;
            outline: none;
            transition: 0.3s;
        }

        .chat-input:focus {
            border-color: #2ecc71;
        }

        .chat-send-btn {
            width: 45px;
            height: 45px;
            border-radius: 50%;
            background: #2ecc71;
            border: none;
            color: white;
            font-size: 18px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: 0.3s;
        }

        .chat-send-btn:hover {
            background: #27ae60;
            transform: scale(1.05);
        }

        .chat-send-btn:disabled {
            background: #ccc;
            cursor: not-allowed;
            transform: none;
        }

        @media (max-width: 500px) {
            #krishi-chat-window {
                width: calc(100vw - 20px);
                height: calc(100vh - 130px);
                right: 10px;
                bottom: 90px;
            }
        }
    `;
    document.head.appendChild(style);

    // Load Chart.js from CDN
    const chartScript = document.createElement('script');
    chartScript.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js';
    document.head.appendChild(chartScript);

    // ========== CREATE HTML STRUCTURE ==========
    const chatHTML = `
        <div id="krishi-chatbot-container">
            <button id="krishi-chat-button" title="चैट शुरू करें">
                🌱
            </button>

            <div id="krishi-chat-window">
                <div class="chat-header">
                    <h3>🌱 कृषि सहायक AI</h3>
                    <button class="chat-close">×</button>
                </div>

                <div class="chat-messages">
                    <div class="message bot">
                        <div class="message-bubble">
नमस्ते! 🙏 मैं आपका AI कृषि सहायक हूं।

मैं आपकी मदद कर सकता हूं:
📊 सेंसर डेटा देखने में
💧 मोटर कंट्रोल करने में
📈 ग्राफ बनाने में
🌱 खेती की सलाह देने में

आप क्या जानना चाहते हैं?
                        </div>
                    </div>
                    <div class="typing-indicator">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>

                <div class="quick-actions">
                    <button class="quick-btn" data-msg="सब कुछ कैसा है?">📊 स्थिति</button>
                    <button class="quick-btn" data-msg="तापमान कितना है?">🌡️ तापमान</button>
                    <button class="quick-btn" data-msg="मोटर चालू करो">💧 मोटर ON</button>
                    <button class="quick-btn" data-msg="ग्राफ दिखाओ">📈 ग्राफ</button>
                    <button class="quick-btn" data-msg="सलाह दो">💡 सलाह</button>
                </div>

                <div class="chat-input-area">
                    <input type="text" class="chat-input" placeholder="यहां हिंदी में टाइप करें..." autocomplete="off">
                    <button class="chat-send-btn">➤</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', chatHTML);

    // ========== GET ELEMENTS ==========
    const chatButton = document.getElementById('krishi-chat-button');
    const chatWindow = document.getElementById('krishi-chat-window');
    const closeBtn = chatWindow.querySelector('.chat-close');
    const messagesDiv = chatWindow.querySelector('.chat-messages');
    const typingIndicator = chatWindow.querySelector('.typing-indicator');
    const inputField = chatWindow.querySelector('.chat-input');
    const sendBtn = chatWindow.querySelector('.chat-send-btn');
    const quickBtns = chatWindow.querySelectorAll('.quick-btn');

    // ========== HELPER FUNCTIONS ==========

    // Fetch sensor data from ThingSpeak
    async function getSensorData(numResults = 100) {
        try {
            const url = `https://api.thingspeak.com/channels/${CONFIG.THINGSPEAK.CHANNEL_ID}/feeds.json?api_key=${CONFIG.THINGSPEAK.READ_API_KEY}&results=${numResults}`;
            const response = await fetch(url);
            const data = await response.json();
            
            if (data && data.feeds && data.feeds.length > 0) {
                const latest = data.feeds[data.feeds.length - 1];
                return {
                    temperature: parseFloat(latest.field1 || 0),
                    humidity: parseFloat(latest.field2 || 0),
                    soil: parseInt(latest.field3 || 0),
                    gas: parseInt(latest.field4 || 0),
                    rain: parseInt(latest.field5 || 0),
                    motor: parseInt(latest.field6 || 0),
                    timestamp: latest.created_at,
                    history: data.feeds,
                    allFeeds: data.feeds
                };
            }
        } catch (error) {
            console.error('Error fetching sensor data:', error);
        }
        return null;
    }

    // Control motor
    async function controlMotor(state) {
        try {
            const url = `https://api.thingspeak.com/update?api_key=${CONFIG.THINGSPEAK.WRITE_API_KEY}&field6=${state}`;
            const response = await fetch(url);
            const result = await response.text();
            return parseInt(result) > 0;
        } catch (error) {
            console.error('Error controlling motor:', error);
            return false;
        }
    }

    // Create interactive chart
    function createChart(sensorData, chartType = 'all') {
        if (!sensorData.allFeeds || sensorData.allFeeds.length === 0) {
            return null;
        }

        const chartId = 'chart-' + Date.now();
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot';
        
        const bubble = document.createElement('div');
        bubble.className = 'message-bubble wide';
        
        const chartContainer = document.createElement('div');
        chartContainer.className = 'chart-container';
        chartContainer.innerHTML = `<canvas id="${chartId}"></canvas>`;
        
        bubble.appendChild(chartContainer);
        messageDiv.appendChild(bubble);
        messagesDiv.insertBefore(messageDiv, typingIndicator);

        // Wait for Chart.js to load
        setTimeout(() => {
            if (typeof Chart === 'undefined') {
                bubble.innerHTML = '📊 ग्राफ लोड नहीं हो सका। कृपया फिर से प्रयास करें।';
                return;
            }

            const ctx = document.getElementById(chartId);
            if (!ctx) return;

            // Prepare data - take last 20 readings
            const recentData = sensorData.allFeeds.slice(-20);
            const labels = recentData.map((f, i) => {
                const date = new Date(f.created_at);
                return date.toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' });
            });

            const datasets = [];

            if (chartType === 'all' || chartType === 'temperature') {
                datasets.push({
                    label: 'तापमान (°C)',
                    data: recentData.map(f => parseFloat(f.field1 || 0)),
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    tension: 0.4,
                    fill: true
                });
            }

            if (chartType === 'all' || chartType === 'humidity') {
                datasets.push({
                    label: 'नमी (%)',
                    data: recentData.map(f => parseFloat(f.field2 || 0)),
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    tension: 0.4,
                    fill: true
                });
            }

            if (chartType === 'all' || chartType === 'soil') {
                datasets.push({
                    label: 'मिट्टी',
                    data: recentData.map(f => parseInt(f.field3 || 0)),
                    borderColor: '#8b4513',
                    backgroundColor: 'rgba(139, 69, 19, 0.1)',
                    tension: 0.4,
                    fill: true
                });
            }

            if (chartType === 'all' || chartType === 'gas') {
                datasets.push({
                    label: 'गैस',
                    data: recentData.map(f => parseInt(f.field4 || 0)),
                    borderColor: '#95a5a6',
                    backgroundColor: 'rgba(149, 165, 166, 0.1)',
                    tension: 0.4,
                    fill: true
                });
            }

            new Chart(ctx, {
                type: 'line',
                data: { labels, datasets },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top'
                        },
                        title: {
                            display: true,
                            text: '📊 सेंसर डेटा ग्राफ (पिछले 20 रीडिंग्स)'
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'मान'
                            }
                        },
                        x: {
                            title: {
                                display: true,
                                text: 'समय'
                            }
                        }
                    }
                }
            });
        }, 500);

        messagesDiv.scrollTop = messagesDiv.scrollHeight;
        return true;
    }

    // Call Gemini AI with graph generation capability
    async function callGeminiAI(userMessage, sensorData) {
        // Prepare historical data summary for AI
        let historicalData = '';
        if (sensorData.allFeeds && sensorData.allFeeds.length > 0) {
            const recentEntries = sensorData.allFeeds.slice(-20);
            historicalData = '\n\nपिछली रीडिंग्स (समय के साथ):\n';
            recentEntries.forEach(entry => {
                const date = new Date(entry.created_at);
                historicalData += `${date.toLocaleString('hi-IN')}: तापमान=${entry.field1}°C, नमी=${entry.field2}%, मिट्टी=${entry.field3}, गैस=${entry.field4}\n`;
            });
        }

        const systemPrompt = `तुम एक हिंदी बोलने वाले कृषि सहायक AI हो।

वर्तमान सेंसर डेटा:
- तापमान: ${sensorData.temperature}°C
- नमी: ${sensorData.humidity}%
- मिट्टी: ${sensorData.soil}
- गैस: ${sensorData.gas}
- मोटर: ${sensorData.motor === 1 ? 'चालू' : 'बंद'}
${historicalData}

हिंदी में 2-3 वाक्यों में जवाब दो। इमोजी का इस्तेमाल करो। 

अगर यूजर ग्राफ मांगे तो जवाब में "[GRAPH:type]" लिखो जहां type हो सकता है:
- all (सभी सेंसर)
- temperature (सिर्फ तापमान)
- humidity (सिर्फ नमी)
- soil (सिर्फ मिट्टी)
- gas (सिर्फ गैस)

उदाहरण: "ग्राफ दिखाओ" का जवाब: "यहां आपका डेटा ग्राफ है 📊 [GRAPH:all]"
"तापमान का ग्राफ दिखाओ" का जवाब: "यहां तापमान का ग्राफ है 🌡️ [GRAPH:temperature]"`;

        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${CONFIG.GEMINI_API_KEY}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: `${systemPrompt}\n\nसवाल: ${userMessage}`
                            }]
                        }]
                    })
                }
            );

            if (!response.ok) {
                console.error('API Status:', response.status);
                const errorText = await response.text();
                console.error('API Error:', errorText);
                return 'AI सेवा में समस्या है। बाद में कोशिश करें।';
            }

            const data = await response.json();
            
            if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
                return data.candidates[0].content.parts[0].text;
            }
            
            return 'माफ़ करें, समझ नहीं आया।';
            
        } catch (error) {
            console.error('Gemini Error:', error);
            return 'कनेक्शन में समस्या है।';
        }
    }

    // Add message to chat
    function addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';
        bubble.textContent = text;
        
        messageDiv.appendChild(bubble);
        messagesDiv.insertBefore(messageDiv, typingIndicator);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    // Detect intent
    function detectIntent(message) {
        const lower = message.toLowerCase();
        
        if (lower.includes('मोटर चालू') || lower.includes('motor on') || lower.includes('पानी दो')) {
            return 'motor_on';
        }
        if (lower.includes('मोटर बंद') || lower.includes('motor off') || lower.includes('पानी बंद')) {
            return 'motor_off';
        }
        if (lower.includes('स्थिति') || lower.includes('status') || lower.includes('कैसा है')) {
            return 'status';
        }
        if (lower.includes('तापमान') || lower.includes('temperature')) {
            return 'temperature';
        }
        if (lower.includes('नमी') || lower.includes('humidity')) {
            return 'humidity';
        }
        if (lower.includes('मिट्टी') || lower.includes('soil')) {
            return 'soil';
        }
        if (lower.includes('ग्राफ') || lower.includes('graph') || lower.includes('chart')) {
            return 'graph';
        }
        
        return 'general';
    }

    // Handle send message
    async function handleSendMessage() {
        const message = inputField.value.trim();
        if (!message) return;

        addMessage(message, 'user');
        inputField.value = '';
        sendBtn.disabled = true;
        typingIndicator.classList.add('active');

        try {
            const sensorData = await getSensorData();
            if (!sensorData) {
                addMessage('❌ सेंसर डेटा नहीं मिला।', 'bot');
                return;
            }

            const intent = detectIntent(message);
            let response = '';

            // Handle specific intents first
            if (intent === 'motor_on') {
                const success = await controlMotor(1);
                response = success ? '✅ मोटर चालू हो गई!' : '❌ मोटर चालू नहीं हुई।';
                addMessage(response, 'bot');
            } else if (intent === 'motor_off') {
                const success = await controlMotor(0);
                response = success ? '✅ मोटर बंद हो गई!' : '❌ मोटर बंद नहीं हुई।';
                addMessage(response, 'bot');
            } else if (intent === 'status') {
                response = `📊 खेत की स्थिति:\n\n🌡️ ${sensorData.temperature}°C\n💧 ${sensorData.humidity}%\n🌿 मिट्टी: ${sensorData.soil}\n💨 गैस: ${sensorData.gas}\n🌧️ बारिश: ${sensorData.rain}\n⚙️ मोटर: ${sensorData.motor === 1 ? 'चालू' : 'बंद'}`;
                addMessage(response, 'bot');
            } else if (intent === 'graph') {
                addMessage('📊 ग्राफ तैयार कर रहा हूं...', 'bot');
                createChart(sensorData, 'all');
            } else if (message.includes('नमस्ते') || message.includes('hello')) {
                response = 'नमस्ते! 🙏 मैं आपकी कैसे मदद करूं?';
                addMessage(response, 'bot');
            } else if (message.includes('सलाह')) {
                response = '🌱 खेती की सलाह:\n\n• मिट्टी 300-400 रखें\n• तापमान 20-30°C अच्छा\n• नियमित पानी दें';
                addMessage(response, 'bot');
            } else {
                // Use AI for general questions
                response = await callGeminiAI(message, sensorData);
                
                // Check if AI response contains graph command
                const graphMatch = response.match(/\[GRAPH:(all|temperature|humidity|soil|gas)\]/);
                if (graphMatch) {
                    const graphType = graphMatch[1];
                    const textResponse = response.replace(/\[GRAPH:(all|temperature|humidity|soil|gas)\]/, '').trim();
                    if (textResponse) {
                        addMessage(textResponse, 'bot');
                    }
                    createChart(sensorData, graphType);
                } else {
                    addMessage(response, 'bot');
                }
            }

        } catch (error) {
            console.error('Error:', error);
            addMessage('❌ कुछ गड़बड़ हुई।', 'bot');
        } finally {
            typingIndicator.classList.remove('active');
            sendBtn.disabled = false;
            inputField.focus();
        }
    }

    // ========== EVENT LISTENERS ==========

    chatButton.addEventListener('click', () => {
        chatWindow.classList.toggle('active');
        if (chatWindow.classList.contains('active')) {
            inputField.focus();
        }
    });

    closeBtn.addEventListener('click', () => {
        chatWindow.classList.remove('active');
    });

    sendBtn.addEventListener('click', handleSendMessage);

    inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    });

    quickBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            inputField.value = btn.dataset.msg;
            handleSendMessage();
        });
    });

    console.log('🌱 Krishi Sahayak AI Chatbot loaded!');
    console.log('🤖 Powered by Google Gemini 2.0 Flash');
    console.log('📊 Graph Generation: Enabled');
    console.log('📡 Connected to ThingSpeak Channel: ' + CONFIG.THINGSPEAK.CHANNEL_ID);

})();