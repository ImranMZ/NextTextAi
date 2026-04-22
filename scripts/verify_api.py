import requests
import json

def test_api():
    url = "http://127.0.0.1:8000/api/predict"
    payload = {
        "text": "The board has",
        "num_suggestions": 3
    }
    
    try:
        response = requests.post(url, json=payload)
        if response.status_code == 200:
            data = response.json()
            print("API Response successful!")
            print(f"Suggestions for 'The board has': {data['suggestions']}")
            return True
        else:
            print(f"API Error: {response.status_code}")
            return False
    except Exception as e:
        print(f"Connection failed: {e}")
        return False

if __name__ == "__main__":
    if test_api():
        print("Verification PASSED")
    else:
        print("Verification FAILED")
