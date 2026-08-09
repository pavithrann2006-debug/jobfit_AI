from urllib.parse import urlparse
from pymongo import MongoClient, ReturnDocument
from pymongo.database import Database
from pymongo.errors import ConfigurationError
from typing import Any, Dict, Iterable, Optional
from app.core.config import settings

client = MongoClient(settings.MONGODB_URL)


def _get_database() -> Database:
    try:
        return client.get_default_database()
    except ConfigurationError:
        parsed = urlparse(settings.MONGODB_URL)
        db_name = parsed.path.lstrip("/") or settings.MONGODB_DB_NAME
        return client[db_name]

_database = _get_database()


class Field:
    def __init__(self, name: str):
        self.name = name

    def __eq__(self, other: Any) -> Dict[str, Any]:
        return {self.name: other}

    def __ne__(self, other: Any) -> Dict[str, Any]:
        return {self.name: {"$ne": other}}

    def __lt__(self, other: Any) -> Dict[str, Any]:
        return {self.name: {"$lt": other}}

    def __le__(self, other: Any) -> Dict[str, Any]:
        return {self.name: {"$lte": other}}

    def __gt__(self, other: Any) -> Dict[str, Any]:
        return {self.name: {"$gt": other}}

    def __ge__(self, other: Any) -> Dict[str, Any]:
        return {self.name: {"$gte": other}}

    def in_(self, values: Iterable[Any]) -> Dict[str, Any]:
        return {self.name: {"$in": list(values)}}

    def desc(self) -> tuple[str, int]:
        return (self.name, -1)

    def asc(self) -> tuple[str, int]:
        return (self.name, 1)


class MongoQuery:
    def __init__(self, model_cls: type):
        self.model_cls = model_cls
        self.collection = _database[model_cls.collection_name]
        self._filter: Dict[str, Any] = {}
        self._sort: list[tuple[str, int]] = []
        self._limit: Optional[int] = None

    def filter(self, *conditions: Dict[str, Any]) -> "MongoQuery":
        for condition in conditions:
            if not condition:
                continue
            if not self._filter:
                self._filter = condition
            else:
                self._filter = {"$and": [self._filter, condition]}
        return self

    def order_by(self, *sorts: tuple[str, int]) -> "MongoQuery":
        for s in sorts:
            if isinstance(s, tuple):
                self._sort.append(s)
        return self

    def limit(self, count: int) -> "MongoQuery":
        self._limit = count
        return self

    def first(self) -> Optional[Any]:
        cursor = self.collection.find(self._filter or {})
        if self._sort:
            cursor = cursor.sort(self._sort)
        cursor = cursor.limit(1)
        try:
            doc = next(cursor)
        except StopIteration:
            return None
        return self.model_cls.from_document(doc)

    def all(self) -> list[Any]:
        cursor = self.collection.find(self._filter or {})
        if self._sort:
            cursor = cursor.sort(self._sort)
        if self._limit is not None:
            cursor = cursor.limit(self._limit)
        return [self.model_cls.from_document(doc) for doc in cursor]


class MongoSession:
    def __init__(self, database: Database):
        self.database = database

    def query(self, model_cls: type) -> MongoQuery:
        return MongoQuery(model_cls)

    def add(self, obj: Any) -> None:
        if getattr(obj, "id", None) is None:
            obj.id = get_next_id(obj.collection_name)
        payload = obj.to_document()
        self.database[obj.collection_name].insert_one(payload)

    def delete(self, obj: Any) -> None:
        self.database[obj.collection_name].delete_one({"id": obj.id})

    def commit(self) -> None:
        pass

    def refresh(self, obj: Any) -> Any:
        doc = self.database[obj.collection_name].find_one({"id": obj.id})
        if doc:
            obj.refresh_from_document(doc)
        return obj


def get_next_id(collection_name: str) -> int:
    result = _database.counters.find_one_and_update(
        {"_id": collection_name},
        {"$inc": {"seq": 1}},
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
    return int(result["seq"])


def init_db() -> None:
    _database.users.create_index("id", unique=True)
    _database.users.create_index("email", unique=True)
    _database.resumes.create_index("id", unique=True)
    _database.job_descriptions.create_index("id", unique=True)
    _database.job_match_results.create_index("id", unique=True)
    _database.learning_roadmaps.create_index("id", unique=True)
    _database.application_trackers.create_index("id", unique=True)
    _database.mock_interview_results.create_index("id", unique=True)
    _database.community_posts.create_index("id", unique=True)


db = MongoSession(_database)

def get_db():
    yield db
