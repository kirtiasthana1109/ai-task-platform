import os

from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.environ["MONGO_URI"]
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", "6379"))
REDIS_PASSWORD = os.getenv("REDIS_PASSWORD") or None
TASK_QUEUE_KEY = os.getenv("TASK_QUEUE_KEY", "task_queue")
DB_NAME = os.getenv("DB_NAME", "ai_task_platform")
