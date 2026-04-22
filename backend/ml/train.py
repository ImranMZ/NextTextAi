import torch
import torch.nn as nn
import torch.optim as optim
import numpy as np
import os
import json
import pickle
from model import TextPredictorModel

# Hyperparameters
EMBEDDING_DIM = 128
HIDDEN_DIM = 256
NUM_LAYERS = 2
EPOCHS = 2
BATCH_SIZE = 256
SEQ_LENGTH = 7
LEARNING_RATE = 0.01

def train_model(data_path, save_dir):
    # 1. Load and Tokenize Data
    if data_path.endswith('.json'):
        with open(data_path, 'r', encoding='utf-8') as f:
            sentences = json.load(f)
        text = " ".join(sentences).lower()
    else:
        with open(data_path, 'r', encoding='utf-8') as f:
            text = f.read().lower()
    
    # Split by whitespace and remove empty strings
    words = [w for w in text.split() if w]
    
    # Filter out or handle special tokens if desired, 
    # but for training we usually keep them.
    
    vocab = sorted(list(set(words)))
    vocab_size = len(vocab)
    
    print(f"Vocab size: {vocab_size}, Total words: {len(words)}")
    
    word_to_idx = {word: i for i, word in enumerate(vocab)}
    idx_to_word = {i: word for i, word in enumerate(vocab)}
    
    # 2. Create Sequences
    sequences = []
    targets = []
    for i in range(len(words) - SEQ_LENGTH):
        seq = words[i:i+SEQ_LENGTH]
        target = words[i+SEQ_LENGTH]
        sequences.append([word_to_idx[w] for w in seq])
        targets.append(word_to_idx[target])
    
    # Convert to Tensors
    X = torch.LongTensor(sequences)
    Y = torch.LongTensor(targets)
    
    dataset = torch.utils.data.TensorDataset(X, Y)
    dataloader = torch.utils.data.DataLoader(dataset, batch_size=BATCH_SIZE, shuffle=True)
    
    # 3. Model Setup
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    model = TextPredictorModel(vocab_size, EMBEDDING_DIM, HIDDEN_DIM, NUM_LAYERS).to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE)
    
    # 4. Training Loop
    print(f"Starting training on {device}...")
    for epoch in range(EPOCHS):
        total_loss = 0
        for batch_x, batch_y in dataloader:
            batch_x, batch_y = batch_x.to(device), batch_y.to(device)
            
            optimizer.zero_grad()
            output, _ = model(batch_x)
            
            # We only care about the last output for the next-word prediction
            loss = criterion(output[:, -1, :], batch_y)
            loss.backward()
            optimizer.step()
            
            total_loss += loss.item()
        
        if (epoch+1) % 10 == 0:
            print(f"Epoch {epoch+1}/{EPOCHS}, Loss: {total_loss/len(dataloader):.4f}")
    
    # 5. Save Model and Metadata
    if not os.path.exists(save_dir):
        os.makedirs(save_dir)
        
    torch.save(model.state_dict(), os.path.join(save_dir, 'model.pth'))
    
    metadata = {
        'vocab': vocab,
        'embedding_dim': EMBEDDING_DIM,
        'hidden_dim': HIDDEN_DIM,
        'num_layers': NUM_LAYERS,
        'seq_length': SEQ_LENGTH
    }
    
    with open(os.path.join(save_dir, 'metadata.json'), 'w') as f:
        json.dump(metadata, f)
        
    print(f"Training complete. Model saved to {save_dir}")

if __name__ == "__main__":
    DATA_PATH = r'D:\VibeCode\TextPredictor\ptb_project\ptb_simple_compact.json'
    SAVE_DIR = '.'
    train_model(DATA_PATH, SAVE_DIR)
