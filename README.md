# Testing dump
Random things I experiment with

## Projects

| Folder | What's in it |
| --- | --- |
| [`weiss-player/`](weiss-player/) | RAG / LLM question answering over the "How to Play Weiss" rules docs (LangChain, OpenAI, Llama via DeepInfra) |
| [`weiss-translate/`](weiss-translate/) | OCR on Japanese card images (Tesseract, Google Cloud Vision) piped into the `EricZ0u/WeissTranslate` model |
| [`ai-autofocus/`](ai-autofocus/) | Estimating subject distance from bird species size + bounding box, as a starting point for camera autofocus |
| [`transformers-basics/`](transformers-basics/) | Hugging Face basics: pipelines/tokenizers and fine-tuning DistilBERT on IMDB |
| [`rag-comparison/`](rag-comparison/) | Vector RAG vs. GraphRAG vs. vectorless tree-search RAG vs. decision-based RAG on Weiss Schwarz card data |
| [`terraform-aws/`](terraform-aws/) | First Terraform config, provisioning a single EC2 instance |

## Log
Older notes, kept here for reference. Each project folder has the notes relevant to it.

### 7/03/2024
Did some more stuff with terraform, and then played around with some real time object detection models. I compared RT-DETR and a generic DETR model from huggingface. Running locally on my mac both were pretty slow, but the RT-DETR model did seem to be slightly faster. Next time I'll use python to time them and try running them on some hosted instances, would probably make it a lot faster.
### 7/02/2024
Followed a two hour video guide for terraform. A lot less intimidating than I thought it would be, it's just some simple code and commands. Hardest part is probably just figuring out which resources to provision in the first place.

Read a little about RT-DETR getting added to huggingface, might want to try that for my bird tracking thing.
### 6/29/2024
Started an AI autofocus experiment that uses detection to see bird species and uses their size to estimate distance.
