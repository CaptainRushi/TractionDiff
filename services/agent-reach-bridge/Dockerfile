FROM python:3.12-slim

WORKDIR /app

# Install Agent Reach strictly from GitHub archive (never PyPI).
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir https://github.com/Panniantong/agent-reach/archive/3bf3f00078d32d023b3ee150906e7cd006312e8a.zip

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY main.py .

EXPOSE 8080
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8080}"]
