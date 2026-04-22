const textInput = document.getElementById('textInput');
const predictionOverlay = document.getElementById('predictionOverlay');
const suggestionsContainer = document.getElementById('suggestions');
const statusText = document.getElementById('statusText');

let debounceTimer;

textInput.addEventListener('input', () => {
    updateOverlay();
    
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(fetchPrediction, 200);
});

textInput.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' || e.key === 'ArrowRight') {
        const prediction = predictionOverlay.textContent;
        if (prediction) {
            e.preventDefault();
            acceptPrediction(prediction);
        }
    }
});

async function fetchPrediction() {
    const text = textInput.value;
    if (!text.trim()) {
        suggestionsContainer.innerHTML = '';
        predictionOverlay.textContent = '';
        return;
    }

    try {
        const response = await fetch('http://localhost:8000/api/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text, num_suggestions: 3 })
        });

        const data = await response.json();
        
        displaySuggestions(data.suggestions);
        updatePredictionOverlay(data.prediction);
        
    } catch (error) {
        console.error('Prediction fetch failed:', error);
        statusText.textContent = 'Status: Disconnected';
        document.querySelector('.status-dot').style.background = '#ff3366';
        document.querySelector('.status-dot').style.boxShadow = '0 0 10px #ff3366';
    }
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
    fetchPrediction(); // Get next prediction
}

// Initial status check
fetch('http://localhost:8000/')
    .then(() => {
        statusText.textContent = 'Status: Connected (Word-LSTM v1.0)';
    })
    .catch(() => {
        statusText.textContent = 'Status: Backend Offline (Connect to port 8000)';
    });
