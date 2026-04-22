const textInput = document.getElementById('textInput');
const predictionOverlay = document.getElementById('predictionOverlay');
const suggestionsContainer = document.getElementById('suggestions');
const statusText = document.getElementById('statusText');
const wordCount = document.getElementById('wordCount');
const charCount = document.getElementById('charCount');
const copyBtn = document.getElementById('copyBtn');
const clearBtn = document.getElementById('clearBtn');
const themeToggle = document.getElementById('themeToggle');
const historyList = document.getElementById('historyList');

let debounceTimer;
let predictionHistory = [];

textInput.addEventListener('input', () => {
    updateOverlay();
    updateStats();
    
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(fetchPrediction, 200);
});

copyBtn.addEventListener('click', copyText);
clearBtn.addEventListener('click', clearText);
themeToggle.addEventListener('change', toggleTheme);

textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' || e.key === 'ArrowRight') {
        const prediction = predictionOverlay.textContent;
        if (prediction) {
            e.preventDefault();
            acceptPrediction(prediction);
        }
    }
    
    if (e.ctrlKey && e.key === 'c' && textInput.value) {
        e.preventDefault();
        copyText();
    }
    if (e.ctrlKey && e.key === 'l') {
        e.preventDefault();
        clearText();
    }
});

async function fetchPrediction() {
    const text = textInput.value.trim();
    if (!text) {
        suggestionsContainer.innerHTML = '';
        predictionOverlay.textContent = '';
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/api/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text, num_suggestions: 3 })
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        console.log('Prediction response:', data);
        
        if (data.suggestions && data.suggestions.length > 0) {
            displaySuggestions(data.suggestions);
            updatePredictionOverlay(data.prediction);
            addToHistory(data.suggestions);
            statusText.textContent = 'Status: Connected';
        } else {
            statusText.textContent = 'No suggestions';
        }
        
    } catch (error) {
        console.error('Prediction fetch failed:', error);
        statusText.textContent = 'Status: Error - ' + error.message;
    }
}

function updateStats() {
    const text = textInput.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = text.length;
    wordCount.textContent = `${words} word${words !== 1 ? 's' : ''}`;
    charCount.textContent = `${chars} char${chars !== 1 ? 's' : ''}`;
}

function copyText() {
    if (textInput.value) {
        navigator.clipboard.writeText(textInput.value);
        statusText.textContent = 'Copied!';
        setTimeout(() => {
            statusText.textContent = 'Model: Word-LSTM v1.0';
        }, 1500);
    }
}

function clearText() {
    textInput.value = '';
    suggestionsContainer.innerHTML = '';
    predictionOverlay.textContent = '';
    updateStats();
    textInput.focus();
}

function toggleTheme() {
    if (themeToggle.checked) {
        document.body.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
    } else {
        document.body.removeAttribute('data-theme');
        localStorage.setItem('theme', 'dark');
    }
}

function addToHistory(suggestions) {
    if (!suggestions || suggestions.length === 0) return;
    
    const text = textInput.value.trim();
    if (!text) return;
    
    const entry = `${text} → ${suggestions[0]}`;
    
    if (predictionHistory.length === 0 || predictionHistory[0] !== entry) {
        predictionHistory.unshift(entry);
        if (predictionHistory.length > 20) {
            predictionHistory.pop();
        }
        renderHistory();
    }
}

function renderHistory() {
    if (predictionHistory.length === 0) {
        historyList.innerHTML = '<div class="empty-history">No history yet</div>';
        return;
    }
    
    historyList.innerHTML = '';
    predictionHistory.forEach(item => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.textContent = item;
        div.addEventListener('click', () => {
            const parts = item.split(' → ');
            if (parts[0]) {
                textInput.value = parts[0] + ' ';
                textInput.focus();
                fetchPrediction();
            }
        });
        historyList.appendChild(div);
    });
}

function displaySuggestions(suggestions) {
    suggestionsContainer.innerHTML = '';
    suggestions.forEach(suggestion => {
        const chip = document.createElement('div');
        chip.className = 'suggestion-chip';
        chip.textContent = suggestion;
        chip.addEventListener('click', () => acceptPrediction(suggestion));
        suggestionsContainer.appendChild(chip);
    });
}

function updatePredictionOverlay(prediction) {
    if (!prediction) {
        predictionOverlay.textContent = '';
        return;
    }
    
    // Simple ghost text implementation
    // Find the current text and append the prediction
    // Note: This is a basic version; a perfect overlay requires precise text metrics
    const currentText = textInput.value;
    predictionOverlay.textContent = currentText + " " + prediction;
}

function updateOverlay() {
    // Synchronize scroll and text content basic structure
    // This is hard to do perfectly without a mirror div
    // For now, we rely on the suggestion chips
}

function acceptPrediction(prediction) {
    const space = textInput.value.endsWith(' ') ? '' : ' ';
    textInput.value += space + prediction + ' ';
    textInput.focus();
    updateStats();
    fetchPrediction();
}

function init() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        themeToggle.checked = true;
        document.body.setAttribute('data-theme', 'light');
    }
    
    updateStats();
    renderHistory();
    
    statusText.textContent = 'Checking backend...';
    
    fetch('http://localhost:8080/')
        .then(() => {
            statusText.textContent = 'Status: Connected (Word-LSTM v1.0)';
            console.log('Backend connected successfully');
        })
        .catch((err) => {
            statusText.textContent = 'Status: Backend Offline';
            console.error('Backend connection failed:', err);
        });
}

init();
