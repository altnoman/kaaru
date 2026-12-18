#!/usr/bin/env bash
# Downloads the image model (CLIP) for the build into .cache/models, with retries. Node's own
# fetch tends to drop on these large files; curl resumes them.
set -u
d=.cache/models/Xenova/clip-vit-base-patch32
mkdir -p "$d/onnx"
for f in config.json preprocessor_config.json tokenizer.json tokenizer_config.json special_tokens_map.json \
  onnx/vision_model_quantized.onnx onnx/text_model_quantized.onnx onnx/vision_model_q4.onnx; do
  for try in 1 2 3 4 5; do
    curl -sfL --retry 3 -C - -o "$d/$f" "https://huggingface.co/Xenova/clip-vit-base-patch32/resolve/main/$f" && break
    sleep 2
  done
done
ls -la "$d" "$d/onnx"
