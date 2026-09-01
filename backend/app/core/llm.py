import os
import json
import logging
import httpx
from typing import Optional, Dict, Any, List
from app.core.config import settings

logger = logging.getLogger("jobfit.llm")

# Primary and fallback Gemini models
GEMINI_MODELS = [
    "gemini-3.5-flash",
    "gemini-3.6-flash",
    "gemini-3.7-flash",
    "gemini-2.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest",
]

class LLMProvider:
    def __init__(self):
        self.gemini_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
        self.openai_key = settings.OPENAI_API_KEY or os.getenv("OPENAI_API_KEY")
        self._setup_clients()

    def _setup_clients(self):
        self.active_provider = "mock"
        if self.gemini_key and not self.gemini_key.startswith("your_") and len(self.gemini_key) > 10:
            self.active_provider = "gemini"
            logger.info("✅ Gemini AI API key connected and configured")
        elif self.openai_key and not self.openai_key.startswith("your_") and len(self.openai_key) > 10:
            self.active_provider = "openai"
            logger.info("✅ OpenAI API key connected and configured")
        else:
            logger.info("ℹ️ Running in intelligent fallback mode (no external AI key)")

    async def generate_text(self, prompt: str, system_instruction: str = "") -> str:
        # Try Gemini if key is provided
        if self.gemini_key and len(self.gemini_key) > 10:
            response_text = await self._call_gemini(prompt, system_instruction)
            if response_text:
                return response_text

        # Try OpenAI as secondary provider
        if self.openai_key and len(self.openai_key) > 10:
            response_text = await self._call_openai(prompt, system_instruction)
            if response_text:
                return response_text

        # Fallback intelligent generation
        return self._generate_fallback(prompt, system_instruction)

    async def _call_gemini(self, prompt: str, system_instruction: str = "") -> Optional[str]:
        headers = {"Content-Type": "application/json"}

        payload: Dict[str, Any] = {
            "contents": [
                {"parts": [{"text": prompt}]}
            ]
        }
        if system_instruction:
            payload["systemInstruction"] = {
                "parts": [{"text": system_instruction}]
            }

        async with httpx.AsyncClient(timeout=10.0) as client:
            for model in GEMINI_MODELS:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={self.gemini_key}"
                try:
                    res = await client.post(url, json=payload, headers=headers)
                    if res.status_code == 200:
                        data = res.json()
                        candidates = data.get("candidates", [])
                        if candidates:
                            parts = candidates[0].get("content", {}).get("parts", [])
                            # Extract text excluding thought/reasoning parts
                            text_segments = []
                            for p in parts:
                                if "text" in p and not p.get("thought", False):
                                    text_segments.append(p["text"])
                            if text_segments:
                                return "".join(text_segments).strip()
                            elif parts and "text" in parts[0]:
                                return parts[0]["text"].strip()
                    else:
                        logger.debug(f"Gemini model {model} returned status {res.status_code}")
                except Exception as e:
                    logger.debug(f"Gemini API request exception for {model}: {e}")

        return None

    async def _call_openai(self, prompt: str, system_instruction: str = "") -> Optional[str]:
        try:
            import openai
            client = openai.AsyncOpenAI(api_key=self.openai_key, timeout=8.0)
            messages = []
            if system_instruction:
                messages.append({"role": "system", "content": system_instruction})
            messages.append({"role": "user", "content": prompt})

            resp = await client.chat.completions.create(
                model="gpt-4o-mini",
                messages=messages,
                temperature=0.7,
            )
            if resp.choices and resp.choices[0].message:
                return resp.choices[0].message.content.strip()
        except Exception as e:
            logger.debug(f"OpenAI API call error: {e}")
        return None

    def _generate_fallback(self, prompt: str, system_instruction: str = "") -> str:
        prompt_lower = prompt.lower()
        if "ats" in prompt_lower:
            return (
                "Here are actionable ways to improve your ATS score:\n\n"
                "1. **Use Standard Formatting**: Avoid tables, multi-column layouts, graphics, and text boxes that confuse ATS parsers.\n"
                "2. **Mirror Keywords**: Naturally include exact hard skills and role-specific keywords from the job description.\n"
                "3. **Use Clear Section Headings**: Standardize sections to 'Work Experience', 'Education', 'Skills', and 'Projects'.\n"
                "4. **Quantify Achievements**: Use the STAR method (Action + Context + Quantifiable Metric/Result)."
            )
        elif "interview" in prompt_lower:
            return (
                "Here are key tips to prepare for your interview:\n\n"
                "1. **Structure with STAR**: Frame your behavioral stories with Situation, Task, Action, and Result.\n"
                "2. **Review Core Concepts**: Brush up on system design, core algorithms, and framework-specific patterns.\n"
                "3. **Ask Great Questions**: Prepare 2-3 thoughtful questions about team culture and technical architecture."
            )
        elif "skill" in prompt_lower or "missing" in prompt_lower:
            return (
                "To bridge skill gaps for your target role:\n\n"
                "1. Focus on high-demand core technologies mentioned in current job descriptions.\n"
                "2. Build 1-2 end-to-end full-stack projects deploying the target stack.\n"
                "3. Add certifications or open-source contributions to validate hands-on experience."
            )
        else:
            return (
                "I am here to help you optimize your career path. You can ask me about resume improvements, "
                "ATS optimization, interview prep, skill recommendations, or career progression strategies."
            )

    async def get_status(self) -> Dict[str, Any]:
        """Check live connection to configured LLM providers."""
        gemini_ok = False
        openai_ok = False

        if self.gemini_key and len(self.gemini_key) > 10:
            res = await self._call_gemini("Ping test. Reply with 'OK'.")
            if res:
                gemini_ok = True

        if self.openai_key and len(self.openai_key) > 10:
            res = await self._call_openai("Ping test. Reply with 'OK'.")
            if res:
                openai_ok = True

        return {
            "gemini_connected": gemini_ok,
            "openai_connected": openai_ok,
            "active_provider": "Gemini AI (Connected)" if gemini_ok else ("OpenAI (Connected)" if openai_ok else "Smart Fallback Provider"),
        }


llm_service = LLMProvider()

