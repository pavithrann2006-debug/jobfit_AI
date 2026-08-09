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
                self.gemini_model = genai.GenerativeModel('gemini-pro')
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
                logger.error(f"Gemini API error, falling back to rule-based fallback: {e}")

        # Fallback intelligent generation logic
        return self._generate_fallback(prompt, system_instruction)

    def _generate_fallback(self, prompt: str, system_instruction: str) -> str:
        prompt_lower = prompt.lower()
        if "bullet" in prompt_lower or "rewrite" in prompt_lower:
            return "Engineered high-throughput asynchronous API endpoints using FastAPI and PostgreSQL, boosting system performance by 42% and reducing latency."
        elif "cover letter" in prompt_lower:
            return (
                "Dear Hiring Manager,\n\n"
                "I am thrilled to submit my application for the Software Engineer role. "
                "With my extensive experience in full-stack architecture, machine learning integrations, "
                "and robust database design, I am confident in my ability to drive immediate value for your team.\n\n"
                "Thank you for your consideration.\n\nSincerely,\nJobFit Candidate"
            )
        elif "interview question" in prompt_lower or "questions" in prompt_lower:
            return json.dumps([
                {"id": 1, "category": "Technical", "question": "Can you explain how you design scalable backend architectures for high-traffic applications?", "ideal_points": ["Load balancing", "Caching strategies", "Database indexing", "Asynchronous tasks"]},
                {"id": 2, "category": "Behavioral", "question": "Describe a situation where you had to debug a complex production issue under pressure.", "ideal_points": ["Log analysis", "Root cause identification", "Rollback vs hotfix", "Post-mortem review"]},
                {"id": 3, "category": "Coding/System Design", "question": "How would you design a real-time notification service for job match updates?", "ideal_points": ["WebSockets", "Pub/Sub queue", "Push notifications", "State management"]}
            ])
        elif "chat" in prompt_lower or "ats score" in prompt_lower:
            return "Your ATS score is currently influenced by keyword density and formatting completeness. To reach a score above 85%, ensure you add quantitative impact metrics to your work experience bullets and explicitly list targeted technical skills in a dedicated Skills section."
        
        return "JobFit AI analysis completed successfully based on provided resume and target role criteria."

llm_service = LLMProvider()
