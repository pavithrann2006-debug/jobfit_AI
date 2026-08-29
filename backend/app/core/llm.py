import os
import json
import logging
from typing import Optional, Dict, Any
from app.core.config import settings

logger = logging.getLogger("jobfit.llm")

class LLMProvider:
    def __init__(self):
        self.gemini_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
        self.openai_key = settings.OPENAI_API_KEY or os.getenv("OPENAI_API_KEY")
        self._setup_clients()

    def _setup_clients(self):
        self.client_type = "mock"
        if self.gemini_key:
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.gemini_key)
                self.gemini_model = genai.GenerativeModel('gemini-3.7-flash')
                self.client_type = "gemini"
                logger.info("Configured Gemini API Provider")
            except Exception as e:
                logger.warning(f"Failed to initialize Gemini client: {e}")

    async def generate_text(self, prompt: str, system_instruction: str = "") -> str:
        full_prompt = f"{system_instruction}\n\n{prompt}" if system_instruction else prompt

        if self.client_type == "gemini":
            try:
                response = self.gemini_model.generate_content(full_prompt)
                return response.text
            except Exception as e:
                # Handle NotFound (404) errors which indicate the model name is unavailable
                try:
                    from google.api_core.exceptions import NotFound
                except Exception:
                    NotFound = Exception  # fallback if import fails
                if isinstance(e, NotFound) or "404" in str(e):
                    logger.warning("Gemini model not found (404). Falling back to fallback generation.")
                else:
                    logger.error(f"Gemini API error, falling back to rule-based fallback: {e}")
                # Generic fallback when LLM provider is unavailable
                short = full_prompt[:200].replace("\n", " ")
                return f"Here is a concise answer based on your request: {short}..."
        else:
            # Mock or other provider fallback
            short = full_prompt[:200].replace("\n", " ")
            return f"Here is a concise answer based on your request: {short}..."

    
llm_service = LLMProvider()
