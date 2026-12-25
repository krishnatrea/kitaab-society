FROM python:3.12-slim
WORKDIR /app
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
# It starts as root only to take over the disk, then becomes user 1000 (see settle() in server.py).
CMD ["python", "server.py"]
