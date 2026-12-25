﻿$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$cli = Join-Path $root 'voice/engine/audiocpp_cli.exe'
function Generate($name, $prompt, $seconds, $seed) {
  & $cli --task gen --family stable_audio --model "$root/sfx/small.gguf" --backend cpu --threads 2 --text $prompt --duration-seconds $seconds --num-inference-steps 8 --seed $seed --out "$PSScriptRoot/$name.wav"
  if ($LASTEXITCODE -ne 0) { throw "generation failed: $name" }
  & ffmpeg -v error -y -i "$PSScriptRoot/$name.wav" -ac 1 -codec:a libmp3lame -q:a 4 "$PSScriptRoot/$name.mp3"
  if ($LASTEXITCODE -ne 0) { throw "conversion failed: $name" }
}
Generate warning 'A single short bright metallic warning chime, sharp clean bell ding, isolated sound effect, no music.' 1 42
Generate climax 'A heavy cinematic explosive impact with deep rumbling decay, powerful execution finishing blow, isolated sound effect, no music.' 3 43
& $cli --task tts --family kokoro_tts --model "$root/voice/kokoro.gguf" --backend cpu --threads 2 --language zh --voice-id zf_xiaoxiao --text '評級完成！' --out "$PSScriptRoot/medal.wav"
if ($LASTEXITCODE -ne 0) { throw 'speech generation failed' }
& ffmpeg -v error -y -i "$PSScriptRoot/medal.wav" -ac 1 -codec:a libmp3lame -q:a 4 "$PSScriptRoot/medal.mp3"
if ($LASTEXITCODE -ne 0) { throw 'speech conversion failed' }
