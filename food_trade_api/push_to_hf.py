from huggingface_hub import HfApi, login
import os

# CONFIGURATION
SPACE_NAME = "food-trade-prediction"

def push():
    api = HfApi()
    
    # Using your provided token directly
    token = "YOUR_HUGGINGFACE_TOKEN_HERE"
    login(token=token)
    
    # Detect username
    user_info = api.whoami(token=token)
    username = user_info['name']
    repo_id = f"{username}/{SPACE_NAME}"
    
    print(f"Connecting to Hugging Face profile: {username}...")
    print(f"Target Space: {repo_id}")
    
    # Ensure the Space exists
    print(f"Ensuring Space {repo_id} exists...")
    api.create_repo(repo_id=repo_id, repo_type="space", space_sdk="docker", exist_ok=True)
    
    # Upload everything in the current folder to the Space
    print("Uploading files to Space (this may take a minute due to weights)...")
    api.upload_folder(
        folder_path=".",
        repo_id=repo_id,
        repo_type="space",
        token=token,
        ignore_patterns=["push_to_hf.py", "train_and_save.py", "__pycache__/*", ".git/*"]
    )
    
    print(f"✅ SUCCESS! Your Space is now building.")
    print(f"URL: https://huggingface.co/spaces/{repo_id}")

if __name__ == "__main__":
    push()
