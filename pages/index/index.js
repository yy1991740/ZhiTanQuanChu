// pages/index/index.js
const bluetoothManager = require('../../utils/bluetooth.js');
const storageManager = require('../../utils/storage.js');

// 在 Page 定义前读取深色模式状态，确保初始渲染就是正确的颜色
const initialDarkMode = wx.getStorageSync('darkMode') || false;

Page({
    data: {
        // 蓝牙连接状态
        bluetoothConnected: false,
        bluetoothStatus: '未连接',

        // 当前数据
        currentSH: 0.000,
        currentOPT: 0,
        currentBAT: 0.0,

        // 报警状态
        isAlarm: false,
        previousAlarmState: false,

        // 电池电量图标
        batteryIcon: '🔋',

        // 历史数据（用于图表）
        historyData: [],
        maxHistoryLength: 60,

        // 统计数据（本次连接）
        maxConcentration: 0,
        minConcentration: Infinity,
        avgConcentration: 0,
        dataCount: 0,
        totalConcentration: 0,

        // 会话记录
        sessionId: null,
        sessionStartTime: null,

        // 模拟数据定时器（开发阶段使用）
        simulateTimer: null,
        isSimulating: false,

        // 图表配置
        ec: {
            onInit: null  // 将在onLoad中初始化
        },

        // 深色模式 - 使用预读取的值
        isDarkMode: initialDarkMode
    },

    onLoad() {
        console.log('页面加载');

        // 注册到全局页面列表
        const app = getApp();
        if (app.globalData.pageRegistry) {
            app.globalData.pageRegistry['index'] = this;
        }

        // 预先读取深色模式状态，避免闪白
        const darkMode = wx.getStorageSync('darkMode') || false;
        this.setData({ isDarkMode: darkMode });

        // 设置蓝牙回调
        this.setupBluetoothCallbacks();

        // 初始化图表
        this.initChart();
    },

    onUnload() {
        // 注销页面实例
        const app = getApp();
        if (app.globalData.pageRegistry) {
            delete app.globalData.pageRegistry['index'];
        }

        // 清理定时器
        if (this.data.simulateTimer) {
            clearInterval(this.data.simulateTimer);
        }
    },

    onShow() {
        // 检测深色模式状态
        const darkMode = wx.getStorageSync('darkMode') || false;
        this.setData({ isDarkMode: darkMode });
        this.applyTheme(darkMode);
    },

    applyTheme(isDark) {
        wx.setNavigationBarColor({
            frontColor: isDark ? '#ffffff' : '#000000',
            backgroundColor: isDark ? '#000000' : '#ffffff',
            animation: { duration: 200, timingFunc: 'easeIn' }
        });
        // 设置页面背景色
        wx.setBackgroundColor({
            backgroundColor: isDark ? '#000000' : '#F5F5F7',
            backgroundColorTop: isDark ? '#000000' : '#F5F5F7',
            backgroundColorBottom: isDark ? '#000000' : '#F5F5F7'
        });
        // 设置 TabBar 样式
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            // Custom TabBar logic if existed
        } else {
            wx.setTabBarStyle({
                backgroundColor: isDark ? '#000000' : '#FFFFFF',
                color: isDark ? '#8E8E93' : '#999999',
                selectedColor: isDark ? '#FFFFFF' : '#1D1D1F',
                borderStyle: 'black'
            });
        }
    },

    /**
     * 设置蓝牙回调函数
     */
    setupBluetoothCallbacks() {
        // 接收到数据时的回调
        bluetoothManager.onDataReceived = (data) => {
            this.handleNewData(data);
        };

        // 连接状态变化回调
        bluetoothManager.onConnectionChange = async (connected) => {
            if (!connected) {
                // 异常断开时，先保存会话数据
                await this.saveCurrentSession();
            }

            this.setData({
                bluetoothConnected: connected,
                bluetoothStatus: connected ? '已连接' : '未连接'
            });

            if (!connected) {
                // 重置会话信息
                this.setData({
                    sessionId: null,
                    sessionStartTime: null
                });

                wx.showToast({
                    title: '蓝牙已断开',
                    icon: 'none'
                });
            }
        };
    },

    /**
     * 连接蓝牙设备
     */
    async connectBluetooth() {
        wx.showLoading({ title: '初始化蓝牙...' });

        try {
            // 1. 初始化蓝牙
            await bluetoothManager.initBluetooth();

            wx.showLoading({ title: '搜索设备...' });

            // 2. 搜索设备
            const devices = await bluetoothManager.searchDevices();

            wx.hideLoading();

            if (devices.length === 0) {
                wx.showModal({
                    title: '未找到设备',
                    content: '请确保设备已开启且在附近',
                    showCancel: false
                });
                return;
            }

            // 3. 显示设备列表供用户选择
            const deviceNames = devices.map(d => {
                const name = d.name || d.localName;
                if (name) {
                    return name;
                }
                // 如果没有名称，显示 deviceId 的最后8位
                const shortId = d.deviceId.slice(-8);
                return `蓝牙设备 (${shortId})`;
            });

            console.log('【调试】设备列表:', deviceNames);

            wx.showActionSheet({
                itemList: deviceNames,
                success: async (res) => {
                    wx.showLoading({ title: '连接中...' });

                    const selectedDevice = devices[res.tapIndex];

                    try {
                        await bluetoothManager.connectDevice(selectedDevice.deviceId);

                        wx.hideLoading();
                        wx.showToast({
                            title: '连接成功',
                            icon: 'success'
                        });

                        // 重置统计数据
                        this.setData({
                            bluetoothConnected: true,
                            bluetoothStatus: '已连接',
                            maxConcentration: 0,
                            minConcentration: Infinity,
                            avgConcentration: 0,
                            dataCount: 0,
                            totalConcentration: 0,
                            // 初始化会话信息
                            sessionId: 'session_' + Date.now(),
                            sessionStartTime: Date.now()
                        });
                    } catch (err) {
                        wx.hideLoading();
                        wx.showModal({
                            title: '连接失败',
                            content: err.errMsg || '请重试',
                            showCancel: false
                        });
                    }
                }
            });

        } catch (err) {
            wx.hideLoading();
            console.error('蓝牙操作失败', err);

            wx.showModal({
                title: '蓝牙操作失败',
                content: err.errMsg || '请检查蓝牙是否开启',
                showCancel: false
            });
        }
    },

    /**
     * 断开蓝牙连接
     */
    async disconnectBluetooth() {
        // 保存会话数据
        await this.saveCurrentSession();

        // 先清除会话信息，防止 onConnectionChange 回调再次保存
        this.setData({
            sessionId: null,
            sessionStartTime: null
        });

        await bluetoothManager.disconnect();

        // 重置统计数据
        this.setData({
            bluetoothConnected: false,
            bluetoothStatus: '未连接',
            maxConcentration: 0,
            minConcentration: Infinity,
            avgConcentration: 0,
            dataCount: 0,
            totalConcentration: 0
        });

        wx.showToast({
            title: '已断开连接',
            icon: 'none'
        });
    },

    /**
     * 保存当前会话数据
     */
    async saveCurrentSession() {
        // 检查是否有会话数据需要保存
        if (!this.data.sessionId || !this.data.sessionStartTime || this.data.dataCount === 0) {
            console.log('无会话数据需要保存');
            return;
        }

        const endTime = Date.now();
        const duration = Math.floor((endTime - this.data.sessionStartTime) / 1000); // 秒

        const sessionData = {
            sessionId: this.data.sessionId,
            startTime: this.data.sessionStartTime,
            endTime: endTime,
            duration: duration,
            avgConcentration: parseFloat(this.data.avgConcentration),
            maxConcentration: this.data.maxConcentration,
            minConcentration: this.data.minConcentration === Infinity ? 0 : this.data.minConcentration,
            dataCount: this.data.dataCount
        };

        console.log('准备保存会话数据:', sessionData);

        const success = await storageManager.saveSessionData(sessionData);
        if (success) {
            console.log('会话数据保存成功');
        } else {
            console.error('会话数据保存失败');
        }
    },

    /**
     * 处理接收到的新数据
     */
    handleNewData(data) {
        console.log('收到新数据:', data);

        const concentration = parseFloat(data.SH.toFixed(3));

        // 更新统计数据
        const newDataCount = this.data.dataCount + 1;
        const newTotal = this.data.totalConcentration + concentration;
        const newMax = Math.max(this.data.maxConcentration, concentration);
        const newMin = Math.min(this.data.minConcentration, concentration);
        const newAvg = (newTotal / newDataCount).toFixed(3);

        // 更新当前值和统计
        this.setData({
            currentSH: data.SH.toFixed(3),
            currentOPT: data.OPT,
            currentBAT: data.BAT.toFixed(1),
            maxConcentration: newMax,
            minConcentration: newMin,
            avgConcentration: newAvg,
            dataCount: newDataCount,
            totalConcentration: newTotal,
            // 添加 params 对象供 WXML 显示原始值
            params: {
                SH: data.SH.toFixed(3),
                OPT: data.OPT
            }
        });

        // 更新电池图标
        this.updateBatteryIcon(data.BAT);

        // 检查报警
        this.checkAlarm(data.SH);

        // 添加到历史数据
        this.addHistoryData(data);
    },

    /**
     * 更新电池图标
     */
    updateBatteryIcon(voltage) {
        let icon = '🔋';
        if (voltage < 3.3) {
            icon = '🪫'; // 低电量
        } else if (voltage > 4.0) {
            icon = '🔋'; // 充电中
        }

        this.setData({ batteryIcon: icon });
    },

    /**
     * 检查是否超标报警
     */
    checkAlarm(sh) {
        const isAlarm = sh > 0.08;
        const wasAlarm = this.data.previousAlarmState;

        // 状态变化或持续超标时触发
        if (isAlarm) {
            const now = Date.now();

            // 首次超标
            if (!wasAlarm) {
                console.log('触发报警 - 首次超标');
                this.triggerVibration();
                this.playAlarmSound();
                this.lastAlarmSoundTime = now;
            } else {
                // 持续超标时，每3秒震动和播放声音一次
                if (!this.lastAlarmSoundTime || now - this.lastAlarmSoundTime > 3000) {
                    console.log('触发报警 - 持续超标');
                    this.triggerVibration();
                    this.playAlarmSound();
                    this.lastAlarmSoundTime = now;
                }
            }
        }

        this.setData({
            isAlarm,
            previousAlarmState: isAlarm
        });
    },

    /**
     * 触发震动 (真机兼容版)
     */
    triggerVibration() {
        this.lastVibrateTime = Date.now();

        // 使用 vibrateShort 连续3次模拟长震动，兼容性更好
        const vibrate = () => {
            wx.vibrateShort({
                type: 'heavy',
                success: () => console.log('震动成功'),
                fail: (err) => console.error('震动失败', err)
            });
        };

        vibrate();
        setTimeout(vibrate, 200);
        setTimeout(vibrate, 400);
    },

    /**
     * 测试震动 (调试用)
     */
    testVibration() {
        console.log('手动测试震动');
        wx.vibrateShort({
            type: 'heavy',
            success: () => {
                wx.showToast({ title: '震动成功', icon: 'success' });
            },
            fail: (err) => {
                wx.showToast({ title: '震动失败: ' + err.errMsg, icon: 'none' });
                console.error('震动失败', err);
            }
        });
    },

    /**
     * 播放报警音
     */
    playAlarmSound() {
        const audioContext = wx.createInnerAudioContext();
        audioContext.src = '/audio/beep.wav';
        audioContext.volume = 1.0;

        audioContext.onPlay(() => {
            console.log('报警音开始播放');
        });

        audioContext.onError((err) => {
            console.error('报警音播放失败', err);
        });

        audioContext.onEnded(() => {
            audioContext.destroy();
        });

        audioContext.play();
    },

    /**
     * 开始模拟数据（开发阶段使用）
     */
    startSimulation() {
        if (this.data.isSimulating) {
            return;
        }

        // 重置统计数据
        this.setData({
            isSimulating: true,
            maxConcentration: 0,
            minConcentration: Infinity,
            avgConcentration: 0,
            dataCount: 0,
            totalConcentration: 0
        });

        const timer = setInterval(() => {
            // 生成随机数据
            const data = {
                SH: parseFloat((Math.random() * 0.15).toFixed(3)),
                OPT: Math.floor(Math.random() * 2000) + 1000,
                BAT: parseFloat((3.3 + Math.random() * 0.8).toFixed(1)),
                timestamp: Date.now()
            };

            this.handleNewData(data);
        }, 1000);

        this.setData({ simulateTimer: timer });

        wx.showToast({
            title: '模拟数据已启动',
            icon: 'success'
        });
    },

    /**
     * 停止模拟数据
     */
    stopSimulation() {
        if (this.data.simulateTimer) {
            clearInterval(this.data.simulateTimer);
            this.setData({
                simulateTimer: null,
                isSimulating: false
            });

            wx.showToast({
                title: '模拟数据已停止',
                icon: 'none'
            });
        }
    },

    /**
     * 初始化图表
     */
    initChart() {
        const echarts = require('../../components/ec-canvas/echarts');

        this.setData({
            ec: {
                onInit: (canvas, width, height, dpr) => {
                    // 使用官方ECharts创建图表实例
                    const chart = echarts.init(canvas, null, {
                        width: width,
                        height: height,
                        devicePixelRatio: dpr
                    });
                    canvas.setChart(chart);

                    // 设置初始配置
                    const option = {
                        backgroundColor: 'transparent',
                        grid: {
                            top: 30,
                            right: 20,
                            bottom: 30,
                            left: 50,
                            containLabel: false
                        },
                        xAxis: {
                            type: 'category',
                            data: [],
                            axisLine: {
                                lineStyle: { color: '#4a90d9' }
                            },
                            axisLabel: {
                                color: '#87ceeb',
                                fontSize: 10
                            },
                            splitLine: { show: false }
                        },
                        yAxis: {
                            type: 'value',
                            max: 0.5,
                            min: 0,
                            axisLine: {
                                lineStyle: { color: '#4a90d9' }
                            },
                            axisLabel: {
                                color: '#87ceeb',
                                fontSize: 10,
                                formatter: '{value}'
                            },
                            splitLine: {
                                lineStyle: { color: 'rgba(74, 144, 217, 0.2)' }
                            }
                        },
                        series: [{
                            type: 'line',
                            data: [],
                            smooth: true,
                            symbol: 'circle',
                            symbolSize: 6,
                            lineStyle: {
                                color: '#00ffff',
                                width: 2
                            },
                            itemStyle: {
                                color: '#00ffff'
                            },
                            areaStyle: {
                                color: {
                                    type: 'linear',
                                    x: 0, y: 0, x2: 0, y2: 1,
                                    colorStops: [
                                        { offset: 0, color: 'rgba(0, 255, 255, 0.4)' },
                                        { offset: 1, color: 'rgba(0, 255, 255, 0.05)' }
                                    ]
                                }
                            },
                            markLine: {
                                silent: true,
                                data: [{
                                    yAxis: 0.08,
                                    lineStyle: { color: '#ff4444', type: 'dashed' },
                                    label: {
                                        formatter: '报警阈值',
                                        color: '#ff4444',
                                        fontSize: 10
                                    }
                                }]
                            }
                        }]
                    };

                    chart.setOption(option);

                    // 保存图表实例
                    this.chart = chart;

                    return chart;
                }
            }
        });
    },

    /**
     * 更新图表数据
     */
    updateChart() {
        if (!this.chart) {
            return;
        }

        // 提取数值数组和时间标签
        const values = this.data.historyData.map(item => item.value);
        const times = this.data.historyData.map(item => item.time);

        // 更新图表
        this.chart.setOption({
            xAxis: {
                data: times
            },
            series: [{
                data: values
            }]
        });
    },

    /**
     * 添加历史数据（重写以更新图表）
     */
    addHistoryData(data) {
        const historyData = [...this.data.historyData];

        historyData.push({
            time: new Date().toLocaleTimeString(),
            value: data.SH
        });

        // 保持最近60个数据点
        if (historyData.length > this.data.maxHistoryLength) {
            historyData.shift();
        }

        this.setData({ historyData }, () => {
            // 数据更新后刷新图表
            this.updateChart();
        });
    }
});
