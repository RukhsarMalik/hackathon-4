FROM python:3.12-slim

# Install uv
RUN pip install uv

# HuggingFace Spaces requires a non-root user
RUN useradd -m -u 1000 appuser

WORKDIR /app

# Copy project files
COPY pyproject.toml .
COPY . .

# Install dependencies
RUN uv sync

# Give write permissions for SQLite database
RUN chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

CMD ["uv", "run", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
