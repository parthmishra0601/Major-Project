# Use official Python image
FROM python:3.9-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the code
COPY . .

# Expose port (Hugging Face default is 7860)
EXPOSE 7860

# Run the FastAPI app
CMD ["uvicorn", "app:api", "--host", "0.0.0.0", "--port", "7860"]
