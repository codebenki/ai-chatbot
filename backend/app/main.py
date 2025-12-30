from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
from dotenv import load_dotenv
import os
import json
import re

load_dotenv()

app = FastAPI()

origins = [
    "http://127.0.0.1:5173",
    "http://localhost:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

class Item(BaseModel):
    text: str = None
    is_done: bool = False

class Context(BaseModel):
    content: str

items = []

@app.get("/")
def read_root():
    return {os.getenv("GROQ_API_KEY")}

@app.post("/items")
def create_item(item: Item):
    items.append(item)
    return items

@app.get("/items/{item_id}", response_model=Item)
def get_item(item_id: int) -> Item:
    if item_id < len(items):
        return items[item_id]
    else:
        raise HTTPException(status_code=404, detail="Item not found")


@app.post("/ai")
def ai_chatbot(req: Context):
    # return("Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.")
    # client = Groq(
    #     api_key=os.getenv("GROQ_API_KEY"),
    # )

    # chat_completion = client.chat.completions.create(
    #     messages=[
    #         {
    #             "role": "system",
    #             "content": "You are a helpful AI assistant."
    #         },
    #         {
    #             "role": "user",
    #             "content": req.content,
    #         }
    #     ],
    #     model="llama-3.3-70b-versatile",
    # )

    # return(chat_completion.choices[0].message.content)

    client = Groq(api_key=os.getenv("GROQ_API_KEY"))

    completion = client.chat.completions.create(
        model="meta-llama/llama-4-scout-17b-16e-instruct",
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a professional physical security and CCTV system design expert.\n"
                    "You MUST output raw JSON only.\n"
                    "Do NOT use markdown, backticks, or explanations.\n"
                    "Any response that is not valid JSON is incorrect."
                )
            },
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": (
                            "Analyze the provided floor plan image (top-down view).\n\n"
                            "Task:\n"
                            "Suggest optimal CCTV camera placements based ONLY on what is visible in the image.\n\n"
                            "Assumptions:\n"
                            "- Ceiling-mounted cameras\n"
                            "- 90-degree field of view\n"
                            "- Typical indoor camera range\n"
                            "- One floor only\n\n"
                            "Placement rules:\n"
                            "- Prioritize entrances and exits\n"
                            "- Cover corridors and high-traffic paths\n"
                            "- Minimize blind spots\n"
                            "- Prefer ceiling corners or wall-adjacent positions\n\n"
                            "STRICT PRIVACY RULE:\n"
                            "- Cameras MUST NOT be placed in bedrooms, bathrooms, or private rooms\n"
                            "- Any camera violating this rule is incorrect\n\n"
                            "Output rules:\n"
                            "- Output RAW JSON only\n"
                            "- No markdown, no backticks\n"
                            "- Coordinates must be relative to image size (0–100 percent)\n\n"
                            "Return JSON in this exact structure:\n"
                            "{\n"
                            "  \"estimated_camera_count\": number,\n"
                            "  \"cameras\": [\n"
                            "    {\n"
                            "      \"id\": \"CAM-1\",\n"
                            "      \"x_percent\": number,\n"
                            "      \"y_percent\": number,\n"
                            "      \"direction_degrees\": number,\n"
                            "      \"target_area\": \"string\",\n"
                            "      \"justification\": \"string\"\n"
                            "    }\n"
                            "  ],\n"
                            "  \"overall_coverage_notes\": \"string\"\n"
                            "}\n\n"
                            "Before responding, verify the output is valid JSON with no markdown."
                        )
                    },
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": req.content  # PNG/JPEG floor plan URL or base64 data URL
                        }
                    }
                ]
            }
        ],
        temperature=0.6,
        max_completion_tokens=1024,
        top_p=1,
        stream=False
    )

    raw = completion.choices[0].message.content

    # Convert escaped JSON string → real JSON
    unescaped = raw.encode("utf-8").decode("unicode_escape")
    data = json.loads(unescaped)

    # -------------------------------
    # PRIVACY FILTER (FAIL-SAFE)
    # -------------------------------
    PRIVATE_PATTERNS = [
        r"bed\s*room",        # bedroom, bed room, bed-room
        r"master\s*bed",      # masterbed, master bed
        r"bath\s*room",       # bathroom, bath room
        r"toilet",
        r"rest\s*room",       # restroom
        r"\bwc\b"
    ]

    def is_private_area(text: str) -> bool:
        text = text.lower()
        return any(re.search(pattern, text) for pattern in PRIVATE_PATTERNS)

    filtered_cameras = [
        cam for cam in data["cameras"]
        if not is_private_area(cam["target_area"])
    ]


    data["cameras"] = filtered_cameras
    data["estimated_camera_count"] = len(filtered_cameras)

    return data


