class UnsupportedOperationError(Exception):
    pass


def uppercase(text: str) -> str:
    return text.upper()


def lowercase(text: str) -> str:
    return text.lower()


def reverse(text: str) -> str:
    return text[::-1]


def wordcount(text: str) -> str:
    return str(len(text.split()))


OPERATIONS = {
    "uppercase": uppercase,
    "lowercase": lowercase,
    "reverse": reverse,
    "wordcount": wordcount,
}


def run_operation(operation: str, text: str) -> str:
    handler = OPERATIONS.get(operation)
    if handler is None:
        raise UnsupportedOperationError(f"No handler registered for operation '{operation}'")
    return handler(text)
