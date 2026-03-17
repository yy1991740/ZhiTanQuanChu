// pages/feedback/feedback.js
const initialDarkMode = wx.getStorageSync('darkMode') || false;

Page({
    data: {
        isDarkMode: initialDarkMode,
        feedbackTypes: [
            { id: 'device', name: '设备使用建议' },
            { id: 'feature', name: '功能改进意见' },
            { id: 'product', name: '周边产品需求' },
            { id: 'other', name: '其他反馈' }
        ],
        selectedType: '',
        feedbackContent: '',
        contactInfo: ''
    },

    onLoad() {
        // 注册到全局页面列表
        const app = getApp();
        if (app.globalData.pageRegistry) {
            app.globalData.pageRegistry['feedback'] = this;
        }
    },

    onUnload() {
        const app = getApp();
        if (app.globalData.pageRegistry) {
            delete app.globalData.pageRegistry['feedback'];
        }
    },

    onShow() {
        const darkMode = wx.getStorageSync('darkMode') || false;
        this.setData({ isDarkMode: darkMode });
        this.applyTheme(darkMode);
    },

    /**
     * 选择反馈类型
     */
    selectType(e) {
        const typeId = e.currentTarget.dataset.id;
        this.setData({
            selectedType: typeId
        });
    },

    /**
     * 输入反馈内容
     */
    onContentInput(e) {
        this.setData({
            feedbackContent: e.detail.value
        });
    },

    /**
     * 输入联系方式
     */
    onContactInput(e) {
        this.setData({
            contactInfo: e.detail.value
        });
    },

    /**
     * 提交反馈
     */
    async submitFeedback() {
        // 验证
        if (!this.data.selectedType) {
            wx.showToast({
                title: '请选择反馈类型',
                icon: 'none'
            });
            return;
        }

        if (!this.data.feedbackContent.trim()) {
            wx.showToast({
                title: '请输入反馈内容',
                icon: 'none'
            });
            return;
        }

        wx.showLoading({ title: '提交中...' });

        try {
            // 构建反馈数据
            const feedback = {
                id: 'feedback_' + Date.now(),
                type: this.data.selectedType,
                content: this.data.feedbackContent,
                contact: this.data.contactInfo,
                createTime: Date.now()
            };

            // 保存到本地（实际项目中可以提交到服务器）
            const feedbackList = wx.getStorageSync('feedback_list') || [];
            feedbackList.unshift(feedback);
            wx.setStorageSync('feedback_list', feedbackList);

            wx.hideLoading();

            wx.showModal({
                title: '提交成功',
                content: '感谢您的反馈！我们会认真考虑您的建议。',
                showCancel: false,
                success: () => {
                    // 清空表单
                    this.setData({
                        selectedType: '',
                        feedbackContent: '',
                        contactInfo: ''
                    });

                    // 返回上一页
                    setTimeout(() => {
                        wx.navigateBack();
                    }, 500);
                }
            });

        } catch (err) {
            wx.hideLoading();
            console.error('提交反馈失败:', err);
            wx.showToast({
                title: '提交失败，请重试',
                icon: 'none'
            });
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
