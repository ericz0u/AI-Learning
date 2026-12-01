# Weiss Translate: OCR + translation

Pulling Japanese text off card images and translating it with my fine-tuned [`EricZ0u/WeissTranslate`](https://huggingface.co/EricZ0u/WeissTranslate) model.

| Notebook | Notes |
| --- | --- |
| `TesseractExperimenting.ipynb` | Tesseract (`jpn`) OCR, translation, and drawing the translated text back onto the image |
| `VisionAPItest.ipynb` | Same idea using Google Cloud Vision for OCR, with preprocessing for card symbols (①, ②, …) |

Both were run in Colab (2024-06-12). The Vision notebook asks you to upload your own service account key at runtime.
