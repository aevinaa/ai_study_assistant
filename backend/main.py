from fastapi import FastAPI, UploadFile, File
import shutil
import os
from rag import create_vector_store, query_rag
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("data/docs", exist_ok=True)

@app.post("/upload/")
async def upload(file: UploadFile = File(...)):
    path = f"data/docs/{file.filename}"

    with open(path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    create_vector_store(path)

    return {"message": "File uploaded and processed successfully"}

@app.get("/ask/")
def ask(question: str):
    answer = query_rag(question)
    return {"answer": answer}