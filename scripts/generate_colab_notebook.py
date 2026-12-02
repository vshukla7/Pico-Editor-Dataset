import json
from pathlib import Path

OUT_NB = Path("D:/code playground/Pico-Editor-Dataset/colab_bundle/Pico_Editor_Qwen25_VL_Colab.ipynb")
OUT_NB.parent.mkdir(parents=True, exist_ok=True)


def md_cell(text):
    return {
        "cell_type": "markdown",
        "metadata": {},
        "source": [line + "\n" for line in text.strip().splitlines()],
    }


def code_cell(code):
    return {
        "cell_type": "code",
        "execution_count": None,
        "metadata": {},
        "outputs": [],
        "source": [line + "\n" for line in code.strip().splitlines()],
    }


cells = [
    md_cell(
        """
# Pico-Editor (`Qwen2.5-VL-3B-Instruct`) — Google Colab Fine-Tuning + Dynamic Remotion Test

Is notebook mein hum **step-by-step**:
1. **Before Training Dynamic Test:** Base model (`Qwen2.5-VL-3B-Instruct`) ko exact Remotion prompt dekar code generate karwayenge aur `.mp4` render karenge.
2. **Stage 1 Training (Remotion Code Mastery):** Poore **2,023** `(Prompt -> Code)` components par train karenge (including Ayphic templates + 108 GitHub repos).
3. **Stage 2 Training (Vision Image-Sheet Alignment):** **171+ real rendered 2x2 Contact Image Sheets** (`Image Sheet + Prompt -> Code`) par `UnslothVisionDataCollator` se train karenge.
4. **After Training Dynamic Test:** **Bilkul wahi prompt** fine-tuned `pico-editor` ko dekar code generate & `.mp4` render karenge — aur Base vs `pico-editor` compare karenge!
5. **GGUF Export:** Laptop par local Ollama mein chalane ke liye `pico-editor` export karenge.
        """
    ),
    code_cell(
        """
# Step 1: Check GPU & Install Unsloth + Qwen2.5-VL dependencies
!nvidia-smi
!pip install -q --no-deps bitsandbytes accelerate xformers==0.0.29.post3 peft trl triton cut_cross_entropy unsloth_zoo
!pip install -q sentencepiece protobuf "datasets>=3.4.1" huggingface_hub hf_transfer
!pip install -q --no-deps unsloth
!pip install -q qwen-vl-utils pillow
        """
    ),
    code_cell(
        """
# Step 2: Unzip uploaded colab_bundle.zip (or mount Google Drive)
import json
from pathlib import Path

if Path("/content/colab_bundle.zip").exists() and not Path("/content/colab_bundle").exists():
    !unzip -q /content/colab_bundle.zip -d /content/

# Agar Google Drive mein rakha hai toh uncomment karein:
# from google.colab import drive
# drive.mount('/content/drive')
# BUNDLE_DIR = Path('/content/drive/MyDrive/colab_bundle')

BUNDLE_DIR = Path("/content/colab_bundle")
assert (BUNDLE_DIR / "train_vlm.jsonl").exists(), f"Missing train_vlm.jsonl in {BUNDLE_DIR}"
print("Dataset summary:", (BUNDLE_DIR / "dataset_summary.json").read_text())
        """
    ),
    code_cell(
        """
# Step 3: Load Base Model Qwen/Qwen2.5-VL-3B-Instruct (4-bit)
from unsloth import FastVisionModel
import torch

model, tokenizer = FastVisionModel.from_pretrained(
    "Qwen/Qwen2.5-VL-3B-Instruct",
    load_in_4bit = True,
    use_gradient_checkpointing = "unsloth",
)
print("Base model loaded successfully!")
        """
    ),
    md_cell(
        """
## Step 4: BEFORE TRAINING — Dynamic Remotion Test (Base Model)
Pehle hum untuned base model ko apna standard `benchmark_prompt.json` prompt dekar dekhte hain ki ye kaisa Remotion code likhta hai.
        """
    ),
    code_cell(
        """
import re

benchmark = json.loads((BUNDLE_DIR / "benchmark_prompt.json").read_text())
BENCH_PROMPT = benchmark["prompt"]
SYS_PROMPT = benchmark["system_prompt"]

def run_inference(model, tokenizer, prompt_text, image_path=None, max_new_tokens=1800):
    FastVisionModel.for_inference(model)
    user_content = []
    images = None
    if image_path is not None:
        from PIL import Image
        img = Image.open(image_path).convert("RGB")
        user_content.append({"type": "image"})
        images = [img]
    user_content.append({"type": "text", "text": prompt_text})

    messages = [
        {"role": "system", "content": SYS_PROMPT},
        {"role": "user", "content": user_content},
    ]
    input_text = tokenizer.apply_chat_template(messages, add_generation_prompt=True)
    inputs = tokenizer(
        images,
        input_text,
        add_special_tokens=False,
        return_tensors="pt",
    ).to("cuda")

    with torch.no_grad():
        out_ids = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            use_cache=True,
            temperature=0.2,
            do_sample=True,
        )
    gen_ids = out_ids[:, inputs["input_ids"].shape[1]:]
    return tokenizer.decode(gen_ids[0], skip_special_tokens=True)

def extract_tsx(text):
    m = re.search(r"```(?:tsx|ts|jsx|js)?\\s*\\n([\\s\\S]*?)```", text)
    return m.group(1).strip() if m else text.strip()

base_raw = run_inference(model, tokenizer, BENCH_PROMPT)
base_tsx = extract_tsx(base_raw)
(BUNDLE_DIR / "base_output.tsx").write_text(base_tsx, encoding="utf-8")
print("=== BASE MODEL OUTPUT (first 50 lines) ===")
print("\\n".join(base_tsx.splitlines()[:50]))
        """
    ),
    code_cell(
        """
# Setup Remotion CLI in Colab to render Base vs Fine-Tuned videos right here!
!apt-get -qq update && apt-get -qq install -y nodejs npm chromium-browser ffmpeg >/dev/null 2>&1 || true
!mkdir -p /content/remotion_render && cd /content/remotion_render && npm init -y >/dev/null 2>&1 && npm install --silent remotion @remotion/cli react react-dom >/dev/null 2>&1
print("Colab Remotion render environment ready!")
        """
    ),
    code_cell(
        """
import subprocess

def render_tsx_in_colab(tsx_path, out_mp4):
    work = Path("/content/remotion_render")
    code = Path(tsx_path).read_text()
    (work / "Target.tsx").write_text(code)
    m = re.search(r"export\\s+(?:const|function)\\s+([A-Z][A-Za-z0-9_]*)", code)
    comp_name = m.group(1) if m else None
    imp = f'import {{ {comp_name} as TargetComp }} from "./Target";' if comp_name else 'import TargetComp from "./Target";'
    (work / "Root.tsx").write_text(f'''import React from "react";
import {{ Composition, registerRoot }} from "remotion";
{imp}
registerRoot(() => (
  <Composition id="DynamicShowcase" component={{TargetComp}} durationInFrames={{150}} fps={{30}} width={{1920}} height={{1080}} />
));
''')
    cmd = ["npx", "remotion", "render", "Root.tsx", "DynamicShowcase", str(out_mp4), "--codec=h264"]
    res = subprocess.run(cmd, cwd=str(work), capture_output=True, text=True)
    print(f"Render {out_mp4}: rc={res.returncode}")
    if res.returncode != 0:
        print("Render error:", res.stderr[-1000:])
    return res.returncode == 0

render_tsx_in_colab(BUNDLE_DIR / "base_output.tsx", "/content/base_test.mp4")
        """
    ),
    md_cell(
        """
## Step 5: Attach LoRA Adapters & Prepare 2-Stage Training Datasets
        """
    ),
    code_cell(
        """
model = FastVisionModel.get_peft_model(
    model,
    finetune_vision_layers     = True,
    finetune_language_layers   = True,
    finetune_attention_modules = True,
    finetune_mlp_modules       = True,
    r = 16,
    lora_alpha = 32,
    lora_dropout = 0.05,
    bias = "none",
    random_state = 3407,
)
        """
    ),
    code_cell(
        """
from PIL import Image
from datasets import Dataset

# Stage 1 Dataset: All 2,023 Prompt -> Code pairs (Remotion + Ayphic Mastery)
def load_text_dataset(jsonl_path):
    texts = []
    with open(jsonl_path, "r", encoding="utf-8") as f:
        for line in f:
            if not line.strip():
                continue
            row = json.loads(line)
            msgs = [
                {"role": "system", "content": SYS_PROMPT},
                {"role": "user", "content": row["prompt"]},
                {"role": "assistant", "content": row["code"]},
            ]
            txt = tokenizer.apply_chat_template(msgs, tokenize=False, add_generation_prompt=False)
            texts.append({"text": txt})
    return Dataset.from_list(texts)

# Stage 2 Dataset: Real Rendered Image Contact Sheets (Image + Prompt -> Code)
def load_vision_dataset(jsonl_path, bundle_dir):
    samples = []
    with open(jsonl_path, "r", encoding="utf-8") as f:
        for line in f:
            if not line.strip():
                continue
            row = json.loads(line)
            if not row.get("has_image") or not row.get("image"):
                continue
            img_file = bundle_dir / row["image"]
            if not img_file.exists():
                continue
            img = Image.open(img_file).convert("RGB")
            samples.append({
                "messages": [
                    {"role": "system", "content": [{"type": "text", "text": SYS_PROMPT}]},
                    {
                        "role": "user",
                        "content": [
                            {"type": "image", "image": img},
                            {"type": "text", "text": row["prompt"]},
                        ],
                    },
                    {"role": "assistant", "content": [{"type": "text", "text": row["code"]}]},
                ]
            })
    return samples

text_train_ds = load_text_dataset(BUNDLE_DIR / "train_vlm.jsonl")
text_val_ds = load_text_dataset(BUNDLE_DIR / "val_vlm.jsonl")
vision_train_ds = load_vision_dataset(BUNDLE_DIR / "train_vision_only.jsonl", BUNDLE_DIR)
vision_val_ds = load_vision_dataset(BUNDLE_DIR / "val_vlm.jsonl", BUNDLE_DIR)

print(f"Stage 1 (Code): train={len(text_train_ds)}, val={len(text_val_ds)}")
print(f"Stage 2 (Vision+Code): train={len(vision_train_ds)}, val={len(vision_val_ds)}")
        """
    ),
    code_cell(
        """
# Step 6A: Stage 1 Training — 1 Epoch across all 2,023 Remotion + Ayphic components
from trl import SFTTrainer, SFTConfig

FastVisionModel.for_training(model)

trainer_stage1 = SFTTrainer(
    model = model,
    tokenizer = tokenizer.tokenizer if hasattr(tokenizer, "tokenizer") else tokenizer,
    train_dataset = text_train_ds,
    eval_dataset = text_val_ds,
    dataset_text_field = "text",
    max_seq_length = 4096,
    args = SFTConfig(
        per_device_train_batch_size = 2,
        gradient_accumulation_steps = 8,
        warmup_steps = 20,
        num_train_epochs = 1,
        learning_rate = 2e-4,
        fp16 = not torch.cuda.is_bf16_supported(),
        bf16 = torch.cuda.is_bf16_supported(),
        logging_steps = 10,
        eval_strategy = "steps",
        eval_steps = 40,
        optim = "adamw_8bit",
        weight_decay = 0.01,
        lr_scheduler_type = "cosine",
        seed = 3407,
        output_dir = "/content/pico-stage1",
    ),
)
trainer_stage1.train()
print("Stage 1 Complete!")
        """
    ),
    code_cell(
        """
# Step 6B: Stage 2 Training — 2 Epochs on Real Contact Image Sheets (Vision + Prompt -> Code)
from unsloth.trainer import UnslothVisionDataCollator

FastVisionModel.for_training(model)

trainer_stage2 = SFTTrainer(
    model = model,
    tokenizer = tokenizer,
    data_collator = UnslothVisionDataCollator(model, tokenizer),
    train_dataset = vision_train_ds,
    eval_dataset = vision_val_ds,
    args = SFTConfig(
        per_device_train_batch_size = 2,
        gradient_accumulation_steps = 4,
        warmup_steps = 10,
        num_train_epochs = 2,
        learning_rate = 1e-4,
        fp16 = not torch.cuda.is_bf16_supported(),
        bf16 = torch.cuda.is_bf16_supported(),
        logging_steps = 5,
        eval_strategy = "steps",
        eval_steps = 20,
        optim = "adamw_8bit",
        weight_decay = 0.01,
        lr_scheduler_type = "cosine",
        seed = 3407,
        output_dir = "/content/pico-stage2-final",
        remove_unused_columns = False,
        dataset_text_field = "",
        dataset_kwargs = {"skip_prepare_dataset": True},
        max_seq_length = 4096,
    ),
)
trainer_stage2.train()
print("Stage 2 Vision Alignment Complete!")
        """
    ),
    md_cell(
        """
## Step 7: AFTER TRAINING — Same Exact Prompt Dynamic Test (`pico-editor`)
Ab **bilkul wahi prompt (`BENCH_PROMPT`)** fine-tuned **`pico-editor`** ko denge, render karenge, aur Base Model ke video se compare karenge!
        """
    ),
    code_cell(
        """
ft_raw = run_inference(model, tokenizer, BENCH_PROMPT)
ft_tsx = extract_tsx(ft_raw)
(BUNDLE_DIR / "finetuned_output.tsx").write_text(ft_tsx, encoding="utf-8")

print("=== FINE-TUNED PICO-EDITOR OUTPUT (first 60 lines) ===")
print("\\n".join(ft_tsx.splitlines()[:60]))

render_tsx_in_colab(BUNDLE_DIR / "finetuned_output.tsx", "/content/finetuned_test.mp4")
        """
    ),
    code_cell(
        """
# Play Base vs Fine-Tuned side-by-side inside Colab!
from IPython.display import HTML, display
import base64

def show_video(path, title):
    if not Path(path).exists():
        print(f"Missing {path}")
        return
    b64 = base64.b64encode(Path(path).read_bytes()).decode()
    display(HTML(f"<h4>{title}</h4><video width='640' controls src='data:video/mp4;base64,{b64}'></video>"))

show_video("/content/base_test.mp4", "BEFORE: Base Qwen2.5-VL-3B-Instruct")
show_video("/content/finetuned_test.mp4", "AFTER: Fine-Tuned Pico-Editor")
        """
    ),
    md_cell(
        """
## Step 8: Save LoRA & Export `pico-editor` for Local Laptop (GGUF / Ollama)
        """
    ),
    code_cell(
        """
model.save_pretrained("/content/pico-editor-lora")
tokenizer.save_pretrained("/content/pico-editor-lora")

# Export quantized GGUF (Q4_K_M) for running locally on your i5 laptop
model.save_pretrained_gguf("/content/pico-editor-gguf", tokenizer, quantization_method = "q4_k_m")
print("Saved LoRA + Q4_K_M GGUF! Download /content/pico-editor-gguf and run locally with Ollama!")
        """
    ),
]

notebook = {
    "cells": cells,
    "metadata": {
        "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
        "language_info": {"name": "python", "version": "3.10.12"},
    },
    "nbformat": 4,
    "nbformat_minor": 4,
}

OUT_NB.write_text(json.dumps(notebook, indent=2), encoding="utf-8")
print(f"Regenerated 2-stage Colab notebook at {OUT_NB}")
