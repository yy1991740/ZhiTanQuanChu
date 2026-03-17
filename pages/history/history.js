// pages/history/history.js
const storageManager = require('../../utils/storage.js');

// 在 Page 定义前读取深色模式状态
const initialDarkMode = wx.getStorageSync('darkMode') || false;

Page({
    data: {
        historyList: [],
        statistics: null,
        hasData: false,
        isDarkMode: initialDarkMode
    },

    onLoad() {
        console.log('历史数据页面加载');

        // 注册到全局页面列表
        const app = getApp();
        if (app.globalData.pageRegistry) {
            app.globalData.pageRegistry['history'] = this;
        }

        this.loadHistoryData();
    },

    onUnload() {
        const app = getApp();
        if (app.globalData.pageRegistry) {
            delete app.globalData.pageRegistry['history'];
        }
    },

    onShow() {
        // 检测深色模式状态
        const darkMode = wx.getStorageSync('darkMode') || false;
        this.setData({ isDarkMode: darkMode });
        this.applyTheme(darkMode);

        // 刷新数据
        this.loadHistoryData();
    },

    /**
     * 加载历史数据
     */
    async loadHistoryData() {
        wx.showLoading({ title: '加载中...' });

        try {
            const historyList = await storageManager.getHistoryData();
            const statistics = await storageManager.getStatistics();

            this.setData({
                historyList: historyList,
                statistics: statistics,
                hasData: historyList.length > 0
            });

            console.log('历史数据加载成功:', historyList.length, '条记录');
        } catch (err) {
            console.error('加载历史数据失败:', err);
            wx.showToast({
                title: '加载失败',
                icon: 'none'
            });
        } finally {
            wx.hideLoading();
        }
    },

    /**
     * 删除单条记录
     */
    async deleteSession(e) {
        const sessionId = e.currentTarget.dataset.id;

        wx.showModal({
            title: '确认删除',
            content: '确定要删除这条记录吗？',
            confirmColor: '#FF3B30',
            success: async (res) => {
                if (res.confirm) {
                    wx.showLoading({ title: '删除中...' });

                    const success = await storageManager.deleteSessionData(sessionId);

                    if (success) {
                        wx.showToast({
                            title: '删除成功',
                            icon: 'success'
                        });
                        // 刷新列表
                        this.loadHistoryData();
                    } else {
                        wx.showToast({
                            title: '删除失败',
                            icon: 'none'
                        });
                    }

                    wx.hideLoading();
                }
            }
        });
    },

    /**
     * 清空所有记录
     */
    async clearAll() {
        if (this.data.historyList.length === 0) {
            wx.showToast({
                title: '暂无数据',
                icon: 'none'
            });
            return;
        }

        wx.showModal({
            title: '确认清空',
            content: '确定要清空所有历史记录吗？此操作不可恢复！',
            confirmColor: '#FF3B30',
            success: async (res) => {
                if (res.confirm) {
                    wx.showLoading({ title: '清空中...' });

                    const success = await storageManager.clearAllData();

                    if (success) {
                        wx.showToast({
                            title: '清空成功',
                            icon: 'success'
                        });
                        // 刷新列表
                        this.loadHistoryData();
                    } else {
                        wx.showToast({
                            title: '清空失败',
                            icon: 'none'
                        });
                    }

                    wx.hideLoading();
                }
            }
        });
    },

    /**
     * 格式化时间戳
     */
    formatTime(timestamp) {
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${year}-${month}-${day} ${hours}:${minutes}`;
    },

    /**
     * 格式化时长
     */
    formatDuration(seconds) {
        if (seconds < 60) {
            return seconds + '秒';
        } else if (seconds < 3600) {
            const minutes = Math.floor(seconds / 60);
            const secs = seconds % 60;
            return `${minutes}分${secs}秒`;
        } else {
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            return `${hours}小时${minutes}分`;
        }
    },

    /**
     * 返回上一页
     */
    navigateBack() {
        wx.navigateBack();
    },

    /**
     * 应用主题
     */
    applyTheme(isDark) {
        wx.setNavigationBarColor({
            frontColor: isDark ? '#ffffff' : '#000000',
            backgroundColor: isDark ? '#000000' : '#ffffff',
            animation: { duration: 200, timingFunc: 'easeIn' }
        });

        wx.setBackgroundColor({
            backgroundColor: isDark ? '#000000' : '#F5F5F7',
            backgroundColorTop: isDark ? '#000000' : '#F5F5F7',
            backgroundColorBottom: isDark ? '#000000' : '#F5F5F7'
        });
    }
});
