FROM python:3.13-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 APP_ENV=production
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd -m app && chown -R app /app
USER app
EXPOSE 8000
# --preload creates tables/seeds once before workers fork. Most hosts inject $PORT.
CMD ["sh", "-c", "gunicorn --preload -w 2 --threads 4 -b 0.0.0.0:${PORT:-8000} wsgi:app"]
