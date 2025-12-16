"""
自动随机发送甲醛检测数据到串口
使用方法: python send_random.py

安装依赖: pip install pyserial
"""
import serial
import random
import time
import sys

# ============ 配置 ============
COM_PORT = 'COM3'      # 修改为您的串口号
BAUD_RATE = 9600
INTERVAL = 1           # 发送间隔(秒)
# ==============================

print(f"正在连接 {COM_PORT}...")

try:
    ser = serial.Serial(COM_PORT, BAUD_RATE)
    print(f"✅ 已连接! 开始发送随机数据... (Ctrl+C 停止)\n")
    
    count = 0
    while True:
        count += 1
        
        # 生成随机数据
        sh = round(random.uniform(0.02, 0.12), 3)  # 甲醛浓度
        opt = random.randint(1000, 1500)           # OPT 值
        bat = round(random.uniform(3.3, 4.1), 1)   # 电池电压
        
        # 格式化并发送
        data = f"{{SH:{sh},OPT:{opt},BAT:{bat}}}\n"
        ser.write(data.encode())
        
        # 显示发送状态
        status = "⚠️ 超标" if sh > 0.08 else "✅ 正常"
        print(f"[{count}] SH={sh:.3f} OPT={opt} BAT={bat}V  {status}")
        
        time.sleep(INTERVAL)
        
except serial.SerialException as e:
    print(f"❌ 串口错误: {e}")
    print("请检查:")
    print("  1. COM口号是否正确")
    print("  2. 串口是否被其他程序占用")
    sys.exit(1)
except KeyboardInterrupt:
    ser.close()
    print("\n\n🛑 已停止发送")
