"""
生成一个简短的报警音 (beep.mp3)
"""
import wave
import struct
import math
import os

output_path = r"f:\新建文件夹 (15)\audio\beep.wav"
os.makedirs(os.path.dirname(output_path), exist_ok=True)

# 音频参数
sample_rate = 44100
duration = 0.3  # 秒
frequency = 880  # Hz (A5 音高)
volume = 0.5

# 生成正弦波
samples = []
for i in range(int(sample_rate * duration)):
    t = i / sample_rate
    # 添加淡入淡出避免爆音
    envelope = min(t * 20, 1, (duration - t) * 20)
    sample = volume * envelope * math.sin(2 * math.pi * frequency * t)
    samples.append(int(sample * 32767))

# 写入 WAV 文件
with wave.open(output_path, 'w') as wav:
    wav.setnchannels(1)  # 单声道
    wav.setsampwidth(2)  # 16 位
    wav.setframerate(sample_rate)
    for sample in samples:
        wav.writeframes(struct.pack('h', sample))

print(f"已生成: {output_path}")
print(f"文件大小: {os.path.getsize(output_path)} bytes")
