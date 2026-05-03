# 📚 AI Study Assistant (RAG-based)

## 🚀 Overview
This project is an AI-powered Study Assistant that allows users to upload PDF documents and ask questions based strictly on the document content.

It uses Retrieval-Augmented Generation (RAG) to ensure accurate, context-based responses and avoid hallucinations.

---

## ✨ Features
- 📄 Upload PDF documents
- 💬 Ask questions from the document
- 🧠 AI-generated answers using RAG
- 📌 Summarize uploaded notes
- ❌ Returns "Not in document" for irrelevant queries
- 🎨 Modern chat-style UI

---

## 🧠 How it works (RAG)
1. PDF is uploaded
2. Text is converted into embeddings
3. Stored in a vector database (FAISS)
4. User query → relevant chunks retrieved
5. LLM generates answer using context

---

## 🛠 Tech Stack
- **Backend:** FastAPI
- **Frontend:** React (Vite + Tailwind)
- **AI Model:** Groq API (LLaMA 3)
- **Vector DB:** FAISS
- **Embeddings:** Sentence Transformers

---

## ▶️ How to Run

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```