import os
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_groq import ChatGroq

# Embeddings
embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

# LLM (API)
load_dotenv()
llm = ChatGroq(
    model_name="llama-3.1-8b-instant",
    groq_api_key=os.getenv("GROQ_API_KEY")
)

def create_vector_store(file_path):
    loader = PyPDFLoader(file_path)
    docs = loader.load()

    db = FAISS.from_documents(docs, embeddings)
    db.save_local("data/vectorstore")

def query_rag(question):
    db = FAISS.load_local("data/vectorstore", embeddings, allow_dangerous_deserialization=True)
    docs = db.similarity_search(question, k=3)

    context = "\n".join([doc.page_content for doc in docs])

    prompt = f"""
You are a document-based AI assistant.

If the user asks for a summary:
- Summarize the retrieved context clearly.

For all other questions:
- Answer ONLY from the provided context.

Rules:
- Do NOT guess.
- Do NOT add outside knowledge.
- If the answer is not found, reply exactly: "Answer not found in uploaded document".

Context:
{context}

Question: {question}
"""

    response = llm.invoke(prompt)
    return response.content