// pages/profile/profile.js
Page({
    data: {
        userInfo: {
            avatarUrl: '',
            nickName: ''
        },
        hasUserInfo: false,
        feedback: '',
        products: [
            {
                id: 1,
                name: '专业甲醛检测仪',
                price: '¥299',
                image: '/images/product-detector.png',
                description: '高精度传感器，实时监测空气质量'
            },
            {
                id: 2,
                name: '智能空气净化器',
                price: '¥899',
                image: '/images/product-purifier.png',
                description: '多重过滤系统，有效去除甲醛和PM2.5'
            },
            {
                id: 3,
                name: '活性炭除醛包',
                price: '¥59',
                image: '/images/product-carbon.png',
                description: '天然竹炭，吸附甲醛，环保无污染'
            }
        ]
    },

    /**
     * 选择头像 (微信新API)
     */
    onChooseAvatar(e) {
        const avatarUrl = e.detail.avatarUrl;
        this.setData({
            'userInfo.avatarUrl': avatarUrl
        });

        // 如果昵称也已填写，则标记为已登录
        if (this.data.userInfo.nickName) {
            this.setData({ hasUserInfo: true });
            wx.showToast({ title: '登录成功', icon: 'success' });
        }
    },

    /**
     * 输入昵称
     */
    onNicknameInput(e) {
        const nickName = e.detail.value;
        this.setData({
            'userInfo.nickName': nickName
        });

        // 如果头像也已选择，则标记为已登录
        if (this.data.userInfo.avatarUrl) {
            this.setData({ hasUserInfo: true });
            wx.showToast({ title: '登录成功', icon: 'success' });
        }
    },

    /**
     * 输入反馈内容
     */
    onFeedbackInput(e) {
        this.setData({
            feedback: e.detail.value
        });
    },

    /**
     * 提交反馈
     */
    submitFeedback() {
        const feedback = this.data.feedback.trim();

        if (!feedback) {
            wx.showToast({
                title: '请输入反馈内容',
                icon: 'none',
                duration: 2000
            });
            return;
        }

        // 模拟提交
        wx.showLoading({ title: '提交中...' });

        setTimeout(() => {
            wx.hideLoading();
            wx.showToast({
                title: '提交成功',
                icon: 'success',
                duration: 2000
            });

            // 清空输入框
            this.setData({
                feedback: ''
            });
        }, 1000);
    },

    /**
     * 点击购买按钮
     */
    onBuyTap(e) {
        const id = e.currentTarget.dataset.id;
        const product = this.data.products.find(p => p.id === id);

        wx.showModal({
            title: product.name,
            content: '购买功能开发中，敬请期待！\n\n价格：' + product.price,
            showCancel: true,
            cancelText: '取消',
            confirmText: '知道了'
        });
    }
});
