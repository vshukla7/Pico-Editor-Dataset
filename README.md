# Pico-Editor Dataset

A curated, AST-validated multimodal dataset of **2,134 Remotion motion-graphics & video-editing components**, built for fine-tuning **`Qwen2.5-VL-3B-Instruct`** (`pico-editor`).

## Dataset Overview
- **Total Clean Components:** `2,134` (`clean/remotion_2k.jsonl`)
  - **Ayphic Editor Templates & Components:** `64` (`ayphic_templates/ayphic_all.jsonl`)
  - **Open-Source GitHub Remotion Components:** `2,070` across `107` repositories (`0` TSX/JSX syntax errors via `@babel/parser`)
- **Rendered Visual Contact Sheets:** `185` non-blank 2x2 storyboard sheets (`f=0, f=20, f=45, f=75`) rendered via `@remotion/renderer` (`sheets/` & `colab_bundle/sheets/`)
- **Multimodal Training Splits (`colab_bundle/`):**
  - `train_vlm.jsonl`: `2,023` examples
  - `val_vlm.jsonl`: `111` examples
  - `train_vision_only.jsonl`: `171` image-paired examples (`Contact Sheet + Prompt -> Remotion TSX`)
  - `Pico_Editor_Qwen25_VL_Colab.ipynb`: Ready-to-run Google Colab T4 GPU Unsloth LoRA training + Before/After Remotion benchmark notebook.

## Folder Structure
- `clean/` — Deduplicated, AST-validated, quality-scored Remotion components (`remotion_2k.jsonl`, `stats.json`, `components/`)
- `ayphic_templates/` — Extracted Ayphic Editor templates, captions, and animation primitives
- `sheets/` — Rendered 2x2 Remotion frame contact sheets
- `colab_bundle/` — Training-ready JSONL splits, Colab notebook, and `benchmark_prompt.json`
- `scripts/` — Discovery, scraping, AST validation, contact-sheet rendering, and Colab bundle generation scripts
