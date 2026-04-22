import torch
import torch.nn.functional as F
import json
import os
import sys

# Add ml directory to path to import model
current_dir = os.path.dirname(os.path.abspath(__file__))
ml_dir = os.path.join(current_dir, '..', 'ml')
sys.path.append(ml_dir)

from model import TextPredictorModel

class PredictorService:
    def __init__(self, model_dir):
        self.model_dir = model_dir
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        
        # Load metadata
        with open(os.path.join(model_dir, 'metadata.json'), 'r') as f:
            self.metadata = json.load(f)
            
        self.vocab = self.metadata['vocab']
        self.word_to_idx = {word: i for i, word in enumerate(self.vocab)}
        self.idx_to_word = {i: word for i, word in enumerate(self.vocab)}
        
        self.vocab_size = len(self.vocab)
        self.embedding_dim = self.metadata['embedding_dim']
        self.hidden_dim = self.metadata['hidden_dim']
        self.num_layers = self.metadata['num_layers']
        self.seq_length = self.metadata['seq_length']
        
        # Initialize model
        self.model = TextPredictorModel(
            self.vocab_size, 
            self.embedding_dim, 
            self.hidden_dim, 
            self.num_layers
        ).to(self.device)
        
        # Load trained weights
        self.model.load_state_dict(torch.load(
            os.path.join(model_dir, 'model.pth'), 
            map_location=self.device
        ))
        self.model.eval()

    def predict(self, text, num_predictions=3):
        words = [w for w in text.lower().split() if w]
        if not words:
            return []
        
        # Pad or truncate to seq_length
        if len(words) > self.seq_length:
            words = words[-self.seq_length:]
        
        # Map words to indices, handling unknown words
        indices = []
        for w in words:
            if w in self.word_to_idx:
                indices.append(self.word_to_idx[w])
            else:
                # If word is unknown, we can't reliably predict
                return []
                
        # Padding if necessary
        while len(indices) < self.seq_length:
            indices.insert(0, 0) # Simple padding
            
        x = torch.LongTensor([indices]).to(self.device)
        
        with torch.no_grad():
            output, _ = self.model(x)
            # Get the last output
            last_output = output[0, -1, :]
            
            # Use softmax to get probabilities
            probs = F.softmax(last_output, dim=0)
            
            # Get top suggestions, but filter out technical tokens
            suggestions = []
            _, top_indices = torch.topk(probs, min(self.vocab_size, num_predictions + 5)) # Get a few extra to account for filtering
            
            for idx in top_indices:
                word = self.idx_to_word[idx.item()]
                if word not in ['<unk>', 'n'] and len(suggestions) < num_predictions:
                    suggestions.append(word)
                
            return suggestions

# Singleton instance
_predictor = None

def get_predictor():
    global _predictor
    if _predictor is None:
        model_dir = os.path.join(os.path.dirname(__file__), '..', 'ml')
        _predictor = PredictorService(model_dir)
    return _predictor
