import json
import time
from datetime import datetime, timezone

import redis
from bson import ObjectId
from pymongo import MongoClient
from pymongo.errors import PyMongoError

import config
from operations import UnsupportedOperationError, run_operation

RECONNECT_DELAY_SECONDS = 3
BLOCKING_TIMEOUT_SECONDS = 5


def connect_redis() -> redis.Redis:
    while True:
        try:
            client = redis.Redis(
                host=config.REDIS_HOST,
                port=config.REDIS_PORT,
                password=config.REDIS_PASSWORD,
                decode_responses=True,
            )
            client.ping()
            print("Connected to Redis")
            return client
        except redis.RedisError as exc:
            print(f"Redis connection failed ({exc}), retrying in {RECONNECT_DELAY_SECONDS}s")
            time.sleep(RECONNECT_DELAY_SECONDS)


def connect_mongo():
    while True:
        try:
            client = MongoClient(config.MONGO_URI, serverSelectionTimeoutMS=5000)
            client.admin.command("ping")
            print("Connected to MongoDB")
            return client[config.DB_NAME]
        except PyMongoError as exc:
            print(f"MongoDB connection failed ({exc}), retrying in {RECONNECT_DELAY_SECONDS}s")
            time.sleep(RECONNECT_DELAY_SECONDS)


def log_entry(message: str) -> dict:
    return {"message": message, "timestamp": datetime.now(timezone.utc)}


def process_task(db, task_id: str) -> None:
    tasks = db.tasks
    task = tasks.find_one({"_id": ObjectId(task_id)})

    if task is None:
        print(f"Task {task_id} not found, skipping")
        return

    tasks.update_one(
        {"_id": task["_id"]},
        {
            "$set": {"status": "running", "updatedAt": datetime.now(timezone.utc)},
            "$push": {"logs": log_entry("Worker picked up task")},
        },
    )

    try:
        result = run_operation(task["operation"], task["inputText"])
        tasks.update_one(
            {"_id": task["_id"]},
            {
                "$set": {
                    "status": "success",
                    "result": result,
                    "updatedAt": datetime.now(timezone.utc),
                },
                "$push": {"logs": log_entry("Task completed successfully")},
            },
        )
        print(f"Task {task_id} completed")
    except UnsupportedOperationError as exc:
        tasks.update_one(
            {"_id": task["_id"]},
            {
                "$set": {"status": "failed", "updatedAt": datetime.now(timezone.utc)},
                "$push": {"logs": log_entry(f"Task failed: {exc}")},
            },
        )
        print(f"Task {task_id} failed: {exc}")


def main() -> None:
    redis_client = connect_redis()
    db = connect_mongo()

    print("Worker ready, waiting for tasks...")
    while True:
        try:
            item = redis_client.blpop(config.TASK_QUEUE_KEY, timeout=BLOCKING_TIMEOUT_SECONDS)
            if item is None:
                continue

            _, payload = item
            task_id = json.loads(payload)["taskId"]
            process_task(db, task_id)
        except redis.RedisError as exc:
            print(f"Lost connection to Redis ({exc}), reconnecting")
            redis_client = connect_redis()
        except PyMongoError as exc:
            print(f"Lost connection to MongoDB ({exc}), reconnecting")
            db = connect_mongo()


if __name__ == "__main__":
    main()
