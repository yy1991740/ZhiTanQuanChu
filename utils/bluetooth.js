/**
 * 蓝牙连接管理器
 * 负责处理所有蓝牙相关操作：搜索、连接、数据接收
 */

class BluetoothManager {
    constructor() {
        // 数据缓冲区，用于处理分包数据
        this.buffer = '';

        // 连接状态
        this.connected = false;
        this.deviceId = '';
        this.serviceId = '0000FFE0-0000-1000-8000-00805F9B34FB';
        this.characteristicId = '0000FFE1-0000-1000-8000-00805F9B34FB';

        // 数据回调函数
        this.onDataReceived = null;
        this.onConnectionChange = null;
    }

    /**
     * 初始化蓝牙适配器
     */
    async initBluetooth() {
        return new Promise((resolve, reject) => {
            wx.openBluetoothAdapter({
                success: () => {
                    console.log('蓝牙适配器初始化成功');
                    resolve();
                },
                fail: (err) => {
                    console.error('蓝牙适配器初始化失败', err);

                    // 根据错误码提供友好提示
                    let message = '蓝牙初始化失败';

                    if (err.errCode === 10001 || err.errMsg.includes('not available')) {
                        message = '请先打开手机蓝牙开关';
                    } else if (err.errCode === 10000) {
                        message = '当前设备不支持蓝牙';
                    } else if (err.errMsg.includes('auth deny') || err.errMsg.includes('authorize')) {
                        message = '请在设置中允许小程序使用蓝牙';
                    } else if (err.errMsg.includes('open fail')) {
                        message = '请打开手机蓝牙，并确保已授权小程序蓝牙权限';
                    }

                    // 显示提示
                    wx.showModal({
                        title: '蓝牙初始化失败',
                        content: message,
                        showCancel: false,
                        confirmText: '我知道了'
                    });

                    reject(new Error(message));
                }
            });
        });
    }

    /**
     * 搜索蓝牙设备
     * 过滤设备名称包含 HC-08, BT24 或 JDY 的设备
     * 或者包含 FFE0 服务的设备（HC-08 的标准服务）
     */
    async searchDevices() {
        return new Promise((resolve, reject) => {
            const devices = [];
            const deviceMap = new Map(); // 用于去重

            // 开始搜索，指定服务UUID可以提高匹配率
            wx.startBluetoothDevicesDiscovery({
                allowDuplicatesKey: true, // 允许重复上报，以便获取更新的设备信息
                services: [], // 不限制服务，搜索所有设备
                success: () => {
                    console.log('开始搜索蓝牙设备');

                    // 监听发现新设备
                    wx.onBluetoothDeviceFound((res) => {
                        res.devices.forEach(device => {
                            const name = device.name || device.localName || '';

                            // 调试：打印所有发现的设备
                            console.log('【调试】发现蓝牙设备:', {
                                name: device.name,
                                localName: device.localName,
                                deviceId: device.deviceId,
                                RSSI: device.RSSI,
                                advertisServiceUUIDs: device.advertisServiceUUIDs
                            });

                            // 检查是否是目标设备（多种匹配方式）
                            let isTarget = false;

                            // 方式1：通过名称匹配
                            const upperName = name.toUpperCase();
                            if (upperName.includes('HC-08') || upperName.includes('HC08') ||
                                upperName.includes('BT24') || upperName.includes('JDY')) {
                                isTarget = true;
                            }

                            // 方式2：通过服务UUID匹配（FFE0是HC-08的服务）
                            if (device.advertisServiceUUIDs && device.advertisServiceUUIDs.length > 0) {
                                const hasFFE0 = device.advertisServiceUUIDs.some(uuid =>
                                    uuid.toUpperCase().includes('FFE0')
                                );
                                if (hasFFE0) {
                                    isTarget = true;
                                    console.log('【匹配成功】通过服务UUID匹配:', device.deviceId);
                                }
                            }

                            // 添加到列表
                            if (isTarget && !deviceMap.has(device.deviceId)) {
                                deviceMap.set(device.deviceId, device);
                                devices.push(device);
                                console.log('【匹配成功】目标设备:', name || device.deviceId);
                            }
                        });
                    });

                    // 5秒后停止搜索
                    setTimeout(async () => {
                        wx.stopBluetoothDevicesDiscovery();

                        // 如果没找到设备，尝试获取已发现的所有设备
                        if (devices.length === 0) {
                            console.log('【调试】未通过过滤找到设备，获取所有已发现设备...');
                            try {
                                const res = await this._getAllDevices();
                                console.log('【调试】所有已发现设备:', res.devices.length, '个');

                                // 返回所有有信号的设备供用户选择
                                const allDevices = res.devices.filter(d => d.RSSI !== 0);
                                resolve(allDevices);
                            } catch (err) {
                                resolve([]);
                            }
                        } else {
                            resolve(devices);
                        }
                    }, 5000);
                },
                fail: reject
            });
        });
    }

    /**
     * 获取所有已发现的蓝牙设备
     */
    _getAllDevices() {
        return new Promise((resolve, reject) => {
            wx.getBluetoothDevices({
                success: resolve,
                fail: reject
            });
        });
    }

    /**
     * 连接蓝牙设备
     */
    async connectDevice(deviceId) {
        this.deviceId = deviceId;

        try {
            // 1. 连接设备
            await this._createConnection(deviceId);

            // 2. 获取服务
            await this._getServices(deviceId);

            // 3. 获取特征值
            await this._getCharacteristics(deviceId);

            // 4. 开启监听
            await this._enableNotify(deviceId);

            // 5. 监听连接状态变化
            this._listenConnectionChange();

            this.connected = true;
            console.log('蓝牙设备连接成功');

            if (this.onConnectionChange) {
                this.onConnectionChange(true);
            }

            return true;
        } catch (err) {
            console.error('连接失败', err);
            this.connected = false;
            throw err;
        }
    }

    /**
     * 断开连接
     */
    async disconnect() {
        if (this.deviceId) {
            await wx.closeBLEConnection({
                deviceId: this.deviceId
            });
            this.connected = false;
            this.deviceId = '';

            if (this.onConnectionChange) {
                this.onConnectionChange(false);
            }
        }
    }

    /**
     * 创建连接
     */
    _createConnection(deviceId) {
        return new Promise((resolve, reject) => {
            wx.createBLEConnection({
                deviceId,
                success: resolve,
                fail: reject
            });
        });
    }

    /**
     * 获取服务
     */
    _getServices(deviceId) {
        return new Promise((resolve, reject) => {
            wx.getBLEDeviceServices({
                deviceId,
                success: (res) => {
                    // 【调试】打印所有发现的服务
                    console.log('【调试】发现的所有服务:', res.services.map(s => s.uuid));

                    // 查找目标服务
                    const service = res.services.find(s =>
                        s.uuid.toUpperCase().includes('FFE0')
                    );

                    if (service) {
                        this.serviceId = service.uuid;
                        console.log('【调试】使用服务UUID:', this.serviceId);
                        resolve();
                    } else {
                        // 如果没找到FFE0，使用第一个服务尝试
                        console.log('【调试】未找到FFE0服务，尝试使用第一个服务');
                        if (res.services.length > 0) {
                            this.serviceId = res.services[0].uuid;
                            console.log('【调试】使用备用服务UUID:', this.serviceId);
                            resolve();
                        } else {
                            reject(new Error('未找到任何服务'));
                        }
                    }
                },
                fail: reject
            });
        });
    }

    /**
     * 获取特征值
     */
    _getCharacteristics(deviceId) {
        return new Promise((resolve, reject) => {
            wx.getBLEDeviceCharacteristics({
                deviceId,
                serviceId: this.serviceId,
                success: (res) => {
                    // 【调试】打印所有发现的特征值
                    console.log('【调试】发现的所有特征值:', res.characteristics.map(c => ({
                        uuid: c.uuid,
                        properties: c.properties
                    })));

                    // 查找可通知的特征值
                    let characteristic = res.characteristics.find(c =>
                        c.properties.notify && c.uuid.toUpperCase().includes('FFE1')
                    );

                    // 如果没找到FFE1，找任何可通知的特征值
                    if (!characteristic) {
                        characteristic = res.characteristics.find(c => c.properties.notify);
                        console.log('【调试】未找到FFE1，使用备用特征值');
                    }

                    if (characteristic) {
                        this.characteristicId = characteristic.uuid;
                        console.log('【调试】使用特征值UUID:', this.characteristicId);
                        resolve();
                    } else {
                        reject(new Error('未找到可通知特征值'));
                    }
                },
                fail: reject
            });
        });
    }

    /**
     * 开启监听
     */
    _enableNotify(deviceId) {
        return new Promise((resolve, reject) => {
            // 开启notify
            wx.notifyBLECharacteristicValueChange({
                deviceId,
                serviceId: this.serviceId,
                characteristicId: this.characteristicId,
                state: true,
                success: () => {
                    console.log('【调试】通知已开启，开始监听数据...');
                    // 监听数据变化
                    wx.onBLECharacteristicValueChange(this._handleDataReceived.bind(this));
                    resolve();
                },
                fail: (err) => {
                    console.error('【调试】开启通知失败:', err);
                    reject(err);
                }
            });
        });
    }

    /**
     * 处理接收到的数据
     */
    _handleDataReceived(res) {
        // 【调试】打印接收到的原始数据
        console.log('【调试】收到蓝牙数据, 长度:', res.value.byteLength);

        // 将ArrayBuffer转换为字符串
        const data = this._ab2str(res.value);
        console.log('【调试】解码后的数据:', data);

        // 追加到缓冲区
        this.buffer += data;
        console.log('【调试】当前缓冲区:', this.buffer);

        // 检查是否包含完整数据包（以\n结尾）
        if (this.buffer.includes('\n')) {
            const lines = this.buffer.split('\n');

            // 处理完整的行
            for (let i = 0; i < lines.length - 1; i++) {
                this._parseData(lines[i]);
            }

            // 保留未完成的数据
            this.buffer = lines[lines.length - 1];
        }
    }

    /**
     * 解析数据
     * 格式: {SH:0.045,OPT:1205,BAT:3.7}
     */
    _parseData(line) {
        const regex = /\{SH:(.*?),OPT:(.*?),BAT:(.*?)\}/;
        const match = line.match(regex);

        if (match) {
            const data = {
                SH: parseFloat(match[1]),
                OPT: parseInt(match[2]),
                BAT: parseFloat(match[3]),
                timestamp: Date.now()
            };

            console.log('解析数据:', data);

            if (this.onDataReceived) {
                this.onDataReceived(data);
            }
        } else {
            console.warn('数据格式错误:', line);
        }
    }

    /**
     * 监听连接状态变化
     */
    _listenConnectionChange() {
        wx.onBLEConnectionStateChange((res) => {
            console.log('连接状态变化:', res.connected);
            this.connected = res.connected;

            if (this.onConnectionChange) {
                this.onConnectionChange(res.connected);
            }
        });
    }

    /**
     * ArrayBuffer转字符串（小程序兼容版本）
     */
    _ab2str(buffer) {
        // 小程序不支持 TextDecoder，使用传统方式
        const uint8Array = new Uint8Array(buffer);
        let str = '';
        for (let i = 0; i < uint8Array.length; i++) {
            str += String.fromCharCode(uint8Array[i]);
        }
        return str;
    }
}

// 导出单例
const bluetoothManager = new BluetoothManager();

module.exports = bluetoothManager;
