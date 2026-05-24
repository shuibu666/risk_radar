from __future__ import annotations

import json
from functools import lru_cache
from typing import TypeVar

from pydantic import BaseModel

from .config import get_settings

T = TypeVar("T", bound=BaseModel)


class LLMUnavailable(RuntimeError):
    pass


@lru_cache(maxsize=1)
def get_chat_model():
    settings = get_settings()
    if not settings.llm_enabled:
        raise LLMUnavailable("OPENAI_API_KEY is not configured.")
    try:
        from langchain.chat_models import init_chat_model
    except Exception as exc:  # pragma: no cover - dependency guard
        raise LLMUnavailable(f"LangChain chat model dependencies are unavailable: {exc}") from exc
    return init_chat_model(settings.openai_model, temperature=0)


def invoke_structured(
    schema: type[T],
    *,
    system_prompt: str,
    user_payload: dict,
) -> T:
    """Invoke the configured LLM with a Pydantic structured output schema.

    Compatible with providers that do not support OpenAI's ``json_schema``
    response format (e.g. DeepSeek). We append the JSON Schema to the system
    prompt, request raw JSON, and validate the response manually.
    """

    model = get_chat_model()

    schema_json = schema.model_json_schema()
    schema_instruction = (
        "\n\nYou must respond with a single JSON object that conforms to the "
        "following JSON Schema. Do not include any markdown formatting, "
        "explanations, or text outside the JSON object.\n"
        f"{json.dumps(schema_json, ensure_ascii=False, indent=2)}"
    )

    messages = [
        ("system", system_prompt + schema_instruction),
        ("user", json.dumps(user_payload, ensure_ascii=False, indent=2)),
    ]

    response = model.invoke(messages)
    content = response.content if hasattr(response, "content") else str(response)
    content = content.strip()

    # Strip markdown code fences if present
    if content.startswith("```json"):
        content = content[7:]
    elif content.startswith("```"):
        content = content[3:]
    if content.endswith("```"):
        content = content[:-3]
    content = content.strip()

    try:
        parsed = json.loads(content)
    except json.JSONDecodeError as exc:
        raise LLMUnavailable(
            f"Failed to parse LLM response as JSON: {exc}\nResponse: {content[:500]}"
        ) from exc

    try:
        return schema.model_validate(parsed)
    except Exception as exc:
        raise LLMUnavailable(
            f"LLM response does not match expected schema: {exc}\nResponse: {content[:500]}"
        ) from exc
