from sentence_transformers import SentenceTransformer, util
from app.core.config import settings

_model = None


def get_model():
    global _model
    if _model is None:
        _model = SentenceTransformer(settings.semantic_model)
    return _model


def calculate_semantic_score(opportunity_text: str, company_profile_text: str) -> float:
    if not opportunity_text or not company_profile_text:
        return 0.0

    model = get_model()

    embeddings = model.encode(
        [opportunity_text, company_profile_text],
        convert_to_tensor=True
    )

    similarity = util.cos_sim(embeddings[0], embeddings[1]).item()

    # convert from cosine similarity to 0-1 safer format
    similarity = max(0.0, min(1.0, similarity))
    return round(similarity, 4)