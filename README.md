# 📚 AI Study Assistant (RAG-based)

## 🚀 Overview

This project is an AI-powered Study Assistant that allows users to upload PDF documents and ask questions based strictly on the document content.

It uses **Retrieval-Augmented Generation (RAG)** to ensure accurate, context-based responses and reduce hallucinations.


## 🎯 Problem Statement

Students often rely on AI tools that may generate incorrect or hallucinated answers.
This project solves that by restricting responses strictly to uploaded study material.


## ✨ Features

* 📄 Upload PDF documents
* 💬 Ask questions based on document content
* 🧠 AI-generated answers using RAG
* 📌 Summarize uploaded notes
* ❌ Returns *“Answer not found in uploaded document”* for irrelevant queries
* 🎨 Clean and modern chat UI


## 🧠 How it Works (RAG)

1. User uploads a PDF
2. Text is extracted and split into chunks
3. Chunks are converted into embeddings
4. Stored in a vector database (FAISS)
5. User query → relevant chunks retrieved
6. LLM generates response based only on retrieved context


## 🛠 Tech Stack

* **Backend:** FastAPI
* **Frontend:** React (Vite + Tailwind CSS)
* **LLM API:** Groq (LLaMA models)
* **Vector Database:** FAISS
* **Embeddings:** Sentence Transformers


## 🧩 Prompts Used

### 1. Question Answering

“You are a helpful study assistant. Answer ONLY from the given context. If the answer is not found, say: ‘Answer not found in uploaded document’.”

### 2. Summarization

“Summarize the provided document context clearly and concisely.”

### 3. Concept Explanation

“Explain the main concepts from the document in simple terms.”


## 🧪 Sample Inputs & Outputs

| Input                               | Output                                  |
| ----------------------------------- | --------------------------------------- |
| What are operating system services? | Correct explanation from document       |
| Summarize this document             | Summary based on content                |
| Explain system calls                | Context-based explanation               |
| What is machine learning?           | Answer not found in uploaded document |
| Generate key topics                 | Extracted topics from document          |


## ⚙️ Setup & Usage

### 🔹 Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### 🔹 Frontend

```bash
cd frontend
npm install
npm run dev
```


## 📸 Screenshots

### Upload Screen
![Upload](screenshots/upload.png)

### Chat Response
![Chat](screenshots/chat.png)

### Not in Document Case
![Error](screenshots/not_found.png)

* Upload screen
* Chat interface
* “Answer not found in document” response


## ⚠️ Error Handling

* Prevents hallucination by restricting responses to document context
* Returns clear fallback message when answer is not found
* Handles invalid or empty queries gracefully


## 🧠 Lessons Learned

* RAG significantly improves reliability of AI responses
* Prompt design is crucial for controlling LLM behavior
* API integration and debugging require careful handling
* UI and backend alignment is important for correct output


## 🔁 Prompt Iterations

* Initial prompts were too general → led to vague answers
* Refined prompts → improved accuracy and control
* Added strict “Not in document” rule to avoid hallucination


## 🔮 Future Improvements

* Support multiple document uploads
* Add chat history and memory
* Improve UI interactions and animations
* Add voice input feature
* Deploy as a web application


## 📌 Key Concept

This project demonstrates how **RAG (Retrieval-Augmented Generation)** can be used to build AI systems that are more reliable, explainable, and context-aware.


## 👩‍💻 Author

Aditi
Computer Science Engineering Student
