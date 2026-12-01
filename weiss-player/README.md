# Weiss Player: rules Q&A

Experiments for answering Weiss Schwarz rules questions with retrieval-augmented generation over the "How to Play Weiss" text files (not included in this repo; the notebooks expect them in Google Drive or a local `HowToPlayWeiss/` folder).

| Notebook | Date | Notes |
| --- | --- | --- |
| `Semi_Structured_RAG.ipynb` | 2024-06-13 | LangChain semi-structured RAG (Unstructured + Tesseract/poppler for PDFs with tables) adapted to the rules docs |
| `RAG.ipynb` | 2024-06-18 | Basic RAG: Chroma vector store + OpenAI embeddings + `gpt-3.5-turbo` |
| `WSPlayQuestionAnswerer.ipynb` | 2024-06-21 | `RetrievalQA` chain with an in-memory / FAISS store, run in Colab |
| `WSPlayerV3LLAMATEST.ipynb` | 2024-06-28 | Same pipeline, testing a Llama model via DeepInfra alongside OpenAI |

API keys are read from environment variables or files in Google Drive; none are stored here.
