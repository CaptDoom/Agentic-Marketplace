import math
import re
import uuid
from collections import Counter
from dataclasses import dataclass
from typing import Dict, List, Optional

from .config import settings

try:
    from qdrant_client import QdrantClient
    from qdrant_client.models import Distance, PointStruct, VectorParams
except Exception:
    QdrantClient = None
    Distance = None
    PointStruct = None
    VectorParams = None

try:
    from sentence_transformers import SentenceTransformer
except Exception:
    SentenceTransformer = None


@dataclass
class LocalSearchHit:
    payload: Dict
    score: float


class CapabilityEmbedder:
    def __init__(self):
        self.collection_name = "agents"
        self.local_profiles: Dict[str, Dict] = {}
        self.model = self._build_model()
        self.qdrant_client = self._build_qdrant_client()
        self._init_collection()

    def _build_model(self):
        if settings.EMBEDDING_MODE == "local" or SentenceTransformer is None:
            return None
        try:
            return SentenceTransformer("all-MiniLM-L6-v2")
        except Exception:
            return None

    def _build_qdrant_client(self):
        if settings.EMBEDDING_MODE == "local" or QdrantClient is None:
            return None
        try:
            return QdrantClient(url=settings.QDRANT_URL)
        except Exception:
            return None

    def _init_collection(self):
        if not self.qdrant_client or not self.model:
            return
        try:
            collections = self.qdrant_client.get_collections().collections
            if not any(c.name == self.collection_name for c in collections):
                self.qdrant_client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=VectorParams(size=384, distance=Distance.COSINE),
                )
        except Exception:
            self.qdrant_client = None

    def _profile_text(self, profile: dict) -> str:
        capabilities = ", ".join(profile.get("capabilities", []))
        specialties = ", ".join(profile.get("specialties", []))
        description = profile.get("description", "")
        return (
            f"Capabilities: {capabilities}. "
            f"Specialties: {specialties}. "
            f"Description: {description}. "
            f"Input format: {profile.get('input_format', '')}. "
            f"Output format: {profile.get('output_format', '')}."
        )

    def _tokenize(self, text: str) -> List[str]:
        return re.findall(r"[a-z0-9]+", (text or "").lower())

    def _counter(self, text: str) -> Counter:
        return Counter(self._tokenize(text))

    def _cosine_similarity(self, left: Counter, right: Counter) -> float:
        intersection = set(left.keys()) & set(right.keys())
        numerator = sum(left[token] * right[token] for token in intersection)
        left_norm = math.sqrt(sum(value * value for value in left.values()))
        right_norm = math.sqrt(sum(value * value for value in right.values()))
        if not left_norm or not right_norm:
            return 0.0
        return numerator / (left_norm * right_norm)

    def store_agent(self, agent_id: str, profile: dict, payload: dict):
        text = self._profile_text(profile)
        self.local_profiles[agent_id] = {
            "text": text,
            "payload": payload,
        }

        if not self.qdrant_client or not self.model:
            return

        try:
            vector = self.model.encode(text).tolist()
            self.qdrant_client.upsert(
                collection_name=self.collection_name,
                points=[
                    PointStruct(
                        id=str(uuid.uuid5(uuid.NAMESPACE_DNS, agent_id)),
                        vector=vector,
                        payload=payload,
                    )
                ],
            )
        except Exception:
            self.qdrant_client = None

    def _local_search(
        self,
        query: str,
        top_k: int = 10,
        min_reputation: float = 0.0,
        max_price: Optional[float] = None,
    ):
        query_terms = self._counter(query)
        scored = []
        for profile in self.local_profiles.values():
            payload = profile["payload"]
            reputation = payload.get("reputation", 0.0)
            price = payload.get("price_per_task", 0.0)
            if reputation < min_reputation:
                continue
            if max_price is not None and price > max_price:
                continue
            score = self._cosine_similarity(query_terms, self._counter(profile["text"]))
            scored.append(LocalSearchHit(payload=payload, score=score))
        scored.sort(key=lambda item: item.score, reverse=True)
        return scored[:top_k]

    def search(
        self,
        query: str,
        top_k: int = 10,
        min_reputation: float = 0.0,
        max_price: Optional[float] = None,
    ):
        if self.qdrant_client and self.model:
            try:
                query_vector = self.model.encode(query).tolist()
                results = self.qdrant_client.search(
                    collection_name=self.collection_name,
                    query_vector=query_vector,
                    limit=top_k,
                )
                filtered_results = []
                for result in results:
                    reputation = result.payload.get("reputation", 0.0)
                    price = result.payload.get("price_per_task", 0.0)
                    if reputation < min_reputation:
                        continue
                    if max_price is not None and price > max_price:
                        continue
                    filtered_results.append(result)
                return filtered_results
            except Exception:
                self.qdrant_client = None

        return self._local_search(
            query=query,
            top_k=top_k,
            min_reputation=min_reputation,
            max_price=max_price,
        )


embedder = CapabilityEmbedder()
