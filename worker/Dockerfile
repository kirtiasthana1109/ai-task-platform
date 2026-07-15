FROM python:3.12-slim AS deps
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

FROM python:3.12-slim
WORKDIR /app

RUN useradd --create-home --uid 1000 worker
COPY --from=deps --chown=worker:worker /root/.local /home/worker/.local
COPY --chown=worker:worker *.py ./

ENV PATH=/home/worker/.local/bin:$PATH \
    PYTHONUNBUFFERED=1

USER worker

CMD ["python", "worker.py"]
