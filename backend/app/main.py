from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from groq import Groq
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI()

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
    return req.content
    # client = Groq(
    #     api_key=os.getenv("GROQ_API_KEY"),
    # )

    # chat_completion = client.chat.completions.create(
    #     messages=[
    #         {
    #             "role": "user",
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


