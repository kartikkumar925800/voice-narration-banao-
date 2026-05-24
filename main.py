import os
import google.generativeai as genai
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Literal
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

app = FastAPI()

class VisionProfile(BaseModel):
    current_life: str
    main_blocker: str
    vision_12mo: str
    top_motivation: str

class UserInput(BaseModel):
    icp_type: Literal["high_wage", "low_wage"]
    name: str
    current_role: str
    target_role: str
    urgency_months: int
    skills: List[str]
    language: Literal["en", "hi"]
    vision_profile: VisionProfile

class IdentityCard(BaseModel):
    timeframe_label: str
    job_title: str
    context: str
    skills: List[str] = Field(..., description="Strictly output 2 or 3 core skills maximum.")
    proof_point: Optional[str]

    @field_validator('skills')
    @classmethod
    def enforce_skill_limit(cls, v):
        if len(v) > 3:
            return v[:3]
        return v

class ModuleOutput(BaseModel):
    identity_cards: list[IdentityCard]
    narration_script: str

def generate_system_prompt(user: UserInput) -> str:
    return f"""
    You are an expert career coach AI. Generate a personalized 'Possible-Self Vision' roadmap.
    
    USER PROFILE:
    - Name: {user.name}
    - Language Context: {user.language}
    - Current Situation: {user.current_role} ({user.vision_profile.current_life})
    - Target Goal: {user.target_role} ({user.vision_profile.vision_12mo})
    - Primary Blocker: {user.vision_profile.main_blocker}
    - Core Motivation: {user.vision_profile.top_motivation}

    YOUR TASKS:
    1. identity_cards (4 stages: Today, 90 Days, 6 Months, 12 Months):
       - Write punchy, realistic 'context' descriptions showing step-by-step career progression.
       - Ensure the 'proof_point' for Today and 90 Days directly relates to breaking their specific blocker.

    2. narration_script (60-80 words):
       - Speak directly to the user by name. Be empathetic, authoritative, and deeply encouraging.
       - Address their main blocker and validate their core motivation. 
       - CRITICAL LANGUAGE RULE: If Language Context is 'hi', do not just translate English to Hindi. You must write in natural, spoken conversational Hindi (Devanagari script) as if a real Indian career mentor is speaking to them. Use a warm, respectful tone (e.g., avoid overly formal textbook Hindi; keep it accessible).
    """

@app.post("/generate", response_model=ModuleOutput)
async def generate_vision(payload: UserInput):
    try:
        model = genai.GenerativeModel("models/gemini-2.5-flash")
        prompt = generate_system_prompt(payload)
        
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json",
                response_schema=ModuleOutput,
                temperature=0.7
            )
        )
        
        validated_data = ModuleOutput.model_validate_json(response.text)
        return validated_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
