/**
 * 数据存储管理模块
 * 负责保存和管理蓝牙连接会话的历史数据
 */

/**
 * 保存单次会话数据
 * @param {Object} sessionData - 会话数据对象
 * @param {string} sessionData.sessionId - 会话ID
 * @param {number} sessionData.startTime - 开始时间戳
 * @param {number} sessionData.endTime - 结束时间戳
 * @param {number} sessionData.duration - 持续时长(秒)
 * @param {number} sessionData.avgConcentration - 平均浓度
 * @param {number} sessionData.maxConcentration - 最高浓度
 * @param {number} sessionData.minConcentration - 最低浓度
 * @param {number} sessionData.dataCount - 数据点数量
 * @returns {Promise<boolean>} 保存是否成功
 */
async function saveSessionData(sessionData) {
    try {
        // 获取当前用户的openid
        const openid = await getUserOpenId();

        // 构建完整的会话记录
        const record = {
            ...sessionData,
            userId: openid,
            createTime: Date.now()
        };

        // 获取现有历史记录
        const historyList = await getHistoryData();

        // 添加新记录到列表开头
        historyList.unshift(record);

        // 限制存储数量，保留最近100条
        const limitedList = historyList.slice(0, 100);

        // 保存到本地存储
        wx.setStorageSync('session_history', limitedList);

        console.log('会话数据保存成功:', record);
        return true;
    } catch (err) {
        console.error('保存会话数据失败:', err);
        return false;
    }
}

/**
 * 获取用户的唯一标识ID
 * 使用本地生成的唯一ID，无需云函数支持
 * @returns {Promise<string>} 用户唯一ID
 */
function getUserOpenId() {
    return new Promise((resolve) => {
        // 尝试从本地缓存获取
        const cachedId = wx.getStorageSync('user_openid');
        if (cachedId) {
            resolve(cachedId);
            return;
        }

        // 生成本地唯一ID
        const localId = generateFallbackId();
        // 缓存到openid字段，保持向后兼容
        wx.setStorageSync('user_openid', localId);
        console.log('生成本地用户ID:', localId);
        resolve(localId);
    });
}

/**
 * 生成降级方案的本地唯一ID
 * @returns {string} 本地唯一ID
 */
function generateFallbackId() {
    let localId = wx.getStorageSync('local_user_id');
    if (!localId) {
        localId = 'local_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        wx.setStorageSync('local_user_id', localId);
    }
    return localId;
}

/**
 * 获取历史数据列表
 * @returns {Promise<Array>} 历史记录数组
 */
async function getHistoryData() {
    try {
        const historyList = wx.getStorageSync('session_history') || [];

        // 获取当前用户的openid
        const openid = await getUserOpenId();

        // 过滤出当前用户的记录
        const userHistory = historyList.filter(item => item.userId === openid);

        // 按时间倒序排列
        userHistory.sort((a, b) => b.startTime - a.startTime);

        return userHistory;
    } catch (err) {
        console.error('获取历史数据失败:', err);
        return [];
    }
}

/**
 * 删除指定会话记录
 * @param {string} sessionId - 会话ID
 * @returns {Promise<boolean>} 删除是否成功
 */
async function deleteSessionData(sessionId) {
    try {
        const historyList = wx.getStorageSync('session_history') || [];

        // 过滤掉指定ID的记录
        const newList = historyList.filter(item => item.sessionId !== sessionId);

        // 保存更新后的列表
        wx.setStorageSync('session_history', newList);

        console.log('删除会话记录成功:', sessionId);
        return true;
    } catch (err) {
        console.error('删除会话记录失败:', err);
        return false;
    }
}

/**
 * 清空当前用户的所有历史记录
 * @returns {Promise<boolean>} 清空是否成功
 */
async function clearAllData() {
    try {
        const historyList = wx.getStorageSync('session_history') || [];
        const openid = await getUserOpenId();

        // 过滤掉当前用户的记录，保留其他用户的记录
        const otherUsersData = historyList.filter(item => item.userId !== openid);

        // 保存更新后的列表
        wx.setStorageSync('session_history', otherUsersData);

        console.log('清空历史记录成功');
        return true;
    } catch (err) {
        console.error('清空历史记录失败:', err);
        return false;
    }
}

/**
 * 获取历史记录统计信息
 * @returns {Promise<Object>} 统计信息对象
 */
async function getStatistics() {
    try {
        const historyList = await getHistoryData();

        if (historyList.length === 0) {
            return {
                totalSessions: 0,
                totalDuration: 0,
                avgDuration: 0,
                overallAvgConcentration: 0,
                overallMaxConcentration: 0
            };
        }

        const totalSessions = historyList.length;
        const totalDuration = historyList.reduce((sum, item) => sum + item.duration, 0);
        const avgDuration = totalDuration / totalSessions;

        const totalAvgConcentration = historyList.reduce((sum, item) => sum + parseFloat(item.avgConcentration), 0);
        const overallAvgConcentration = (totalAvgConcentration / totalSessions).toFixed(3);

        const overallMaxConcentration = Math.max(...historyList.map(item => item.maxConcentration));

        return {
            totalSessions,
            totalDuration,
            avgDuration: Math.round(avgDuration),
            overallAvgConcentration: parseFloat(overallAvgConcentration),
            overallMaxConcentration
        };
    } catch (err) {
        console.error('获取统计信息失败:', err);
        return null;
    }
}

module.exports = {
    saveSessionData,
    getHistoryData,
    deleteSessionData,
    clearAllData,
    getStatistics,
    getUserOpenId
};
