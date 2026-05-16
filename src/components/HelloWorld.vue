<template>
  <div class="auth-container">
    <!-- logo区域 -->
    <div class="auth-logo-wrapper">
      <img src="@/assets/logo.png" alt="Logo" class="auth-logo" />
      <h1 class="system-title">数据可视化分析系统</h1>
    </div>

    <Tabs type="card" class="auth-tabs">
      <TabPane label="登录">
        <div class="demo-login">
          <!-- 角色选择单选按钮 -->
          <RadioGroup v-model="role" style="margin-bottom: 16px;">
            <Radio label="user">用户</Radio>
            <Radio label="admin">管理员</Radio>
          </RadioGroup>

          <Login @on-submit="handleSubmit">
            <UserName name="username" v-model="username" />
            <Password name="password" v-model="password" />

            <div class="login-error" v-if="errorMessage">{{ errorMessage }}</div>

            <div class="demo-auto-login">
              <Checkbox v-model="autoLogin" size="large">自动登录</Checkbox>
              <a>忘记密码</a>
            </div>
            <Submit />
          </Login>
        </div>
      </TabPane>
      <TabPane label="注册">
        <div class="demo-register">
          <RadioGroup v-model="regRole" style="margin-bottom: 16px;">
            <Radio label="user">用户</Radio>
            <Radio label="admin">管理员</Radio>
          </RadioGroup>
          <Login ref="form" @on-submit="handleRegSubmit">
            <Email name="mail" />
            <Poptip trigger="focus" placement="right" width="240">
              <Password name="password" :rules="passwordRule" placeholder="至少6位密码，区分大小写" @on-change="handleChangePassword" />
              <template #content>
                <div class="demo-register-tip">
                  <div class="demo-register-tip-title" :class="passwordTip.class">
                    强度：{{ passwordTip.strong }}
                  </div>
                  <Progress :percent="passwordTip.percent" hide-info :stroke-width="6" :stroke-color="passwordTip.color" />
                  <div class="demo-register-tip-desc">
                    请至少输入 6 个字符。请不要使用容易被猜到的密码。
                  </div>
                </div>
              </template>
            </Poptip>
            <Password name="passwordConfirm" :rules="passwordConfirmRule" placeholder="确认密码" />
            <Submit>注册</Submit>
          </Login>
        </div>
      </TabPane>
    </Tabs>
    <Divider>------</Divider>
  </div>
</template>

<script>
import { login, register } from '@/api';

export default {
  data() {
    const validatePassCheck = (rule, value, callback) => {
      if (value !== this.$refs.form.formValidate.password) {
        callback(new Error('两次输入的密码不匹配！'));
      } else {
        callback();
      }
    };

    return {
      username: '',
      password: '',
      role: 'user',
      errorMessage: '',
      autoLogin: false,
      passwordRule: [
        { required: true, message: '密码不能为空！', trigger: 'change' },
        { min: 6, message: '密码不能少于6位！', trigger: 'change' }
      ],
      passwordConfirmRule: [
        { required: true, message: '确认密码不能为空！', trigger: 'change' },
        { validator: validatePassCheck, trigger: 'change' }
      ],
      passwordLen: 0,
      regRole: 'user'
    };
  },
  computed: {
    passwordTip() {
      let strong = '强';
      let _className = 'strong';
      let percent = this.passwordLen > 10 ? 10 : this.passwordLen;
      let color = '#19be6b';

      if (this.passwordLen < 6) {
        strong = '太短';
        _className = 'low';
        color = '#ed4014';
      } else if (this.passwordLen < 10) {
        strong = '中';
        _className = 'medium';
        color = '#ff9900';
      }

      return {
        strong,
        class: 'demo-register-tip-' + _className,
        percent: percent * 10,
        color
      }
    }
  },
  methods: {
    async handleSubmit(valid, { username, password }) {
      if (!valid) return;

      this.errorMessage = '';
      const inputUsername = username || this.username;
      const inputPassword = password || this.password;

      await this.loginButtonClick(inputUsername, inputPassword);
    },
    async loginButtonClick(username, password) {
      if (!username || !password) {
        this.errorMessage = '用户名和密码不能为空。';
        return;
      }

      try {
        const data = await login({ username, password, role: this.role });
        
        localStorage.setItem('role', data.role);
        localStorage.setItem('username', username);

        const routePath = data.role === 'admin' ? '/admin_home' : '/user_home';
        this.$router.push(routePath);
      } catch (error) {
        this.errorMessage = error.message || '登录失败，请重试。';
      }
    },
    handleChangePassword(val) {
      this.passwordLen = val.length;
    },
    async handleRegSubmit(valid, { mail, password }) {
      if (!valid) return;

      try {
        await register({ username: mail, password, role: this.regRole });
        
        this.$Modal.confirm({
          title: '注册成功',
          content: `用户名：${mail}`,
          showCancel: false,
          onOk: () => {
            const routePath = this.regRole === 'admin' ? '/admin_home' : '/user_home';
            this.$router.push(routePath);
          }
        });
      } catch (error) {
        this.errorMessage = error.message || '注册失败，请重试。';
      }
    }
  }
};
</script>

<style>
/* ===== 全局背景与粒子效果 ===== */
.auth-container {
  min-height: 100vh;
  background: url('~@/assets/bg.jpg') no-repeat center center fixed;
  background-size: cover;
  position: relative;
  overflow: hidden;
}

.auth-container::before {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    radial-gradient(circle at 50% 50%, rgba(0, 102, 255, 0.05) 1px, transparent 1px);
  background-size: 40px 40px;
  pointer-events: none;
  z-index: 0;
}

/* ===== 中心发光区 ===== */
.auth-container::after {
  content: '';
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, 
    rgba(0, 102, 255, 0.3) 0%, 
    rgba(0, 64, 255, 0.2) 30%, 
    rgba(0, 38, 153, 0.15) 60%, 
    transparent 100%);
  filter: blur(20px);
  pointer-events: none;
  z-index: 0;
}

/* ===== Logo 样式 ===== */
.auth-logo-wrapper {
  position: relative;
  z-index: 2;
  text-align: center;
  padding-top: 30px;
  margin-bottom: 5px;
}

.auth-logo {
  width: 120px;
  height: auto;
  filter: drop-shadow(0 0 20px rgba(0, 102, 255, 0.4));
  animation: logoGlow 3s ease-in-out infinite alternate;
}

.system-title {
  margin: 15px 0 0 0;
  font-size: 28px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 0 20px rgba(0, 102, 255, 0.5),
               0 2px 4px rgba(0, 0, 0, 0.3);
  letter-spacing: 4px;
  animation: titleGlow 3s ease-in-out infinite alternate;
}

@keyframes titleGlow {
  0% {
    text-shadow: 0 0 15px rgba(0, 102, 255, 0.4),
                 0 2px 4px rgba(0, 0, 0, 0.3);
  }
  100% {
    text-shadow: 0 0 25px rgba(0, 102, 255, 0.6),
                 0 2px 4px rgba(0, 0, 0, 0.3);
  }
}

@keyframes logoGlow {
  0% {
    filter: drop-shadow(0 0 15px rgba(0, 102, 255, 0.3));
  }
  100% {
    filter: drop-shadow(0 0 30px rgba(0, 102, 255, 0.6));
  }
}

/* ===== Tabs 卡片样式 ===== */
.auth-tabs {
  position: relative;
  z-index: 1;
  max-width: 500px;
  margin: 0 auto;
  padding-top: 40px;
}

.auth-tabs .ivu-tabs-bar {
  border-bottom-color: rgba(0, 102, 255, 0.2);
}

.auth-tabs .ivu-tabs-tab {
  color: rgba(100, 149, 237, 0.7) !important;
  transition: all 0.3s;
}

.auth-tabs .ivu-tabs-tab:hover {
  color: rgba(55, 147, 240, 0.9) !important;
}

.auth-tabs .ivu-tabs-tab-active {
  color: #0066ff !important;
  background: rgba(0, 102, 255, 0.15) !important;
  border-bottom-color: #0066ff !important;
}

.auth-tabs .ivu-tabs-content {
  color: rgba(255, 255, 255, 0.85);
}

/* ===== 表单卡片容器 ===== */
.demo-login,
.demo-register {
  width: 400px;
  margin: 20px auto !important;
  padding: 30px;
  background: rgba(0, 37, 102, 0.6);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(0, 102, 255, 0.15);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), 
              0 0 60px rgba(0, 102, 255, 0.08);
} 

.login-error {
  color: #ff4d4f;
  background: rgba(255, 77, 79, 0.1);
  border: 1px solid rgba(255, 77, 79, 0.2);
  padding: 10px 14px;
  border-radius: 4px;
  margin-bottom: 16px;
  font-size: 14px;
}


/* ===== 输入框样式 ===== */
.auth-tabs .ivu-input {
  background: rgba(0, 26, 102, 0.4) !important;
  border: 1px solid rgba(0, 102, 255, 0.2) !important;
  color: rgba(255, 255, 255, 0.9) !important;
  transition: all 0.3s;
}

.auth-tabs .ivu-input:focus {
  border-color: #0066ff !important;
  box-shadow: 0 0 0 2px rgba(0, 102, 255, 0.15) !important;
}

.auth-tabs .ivu-input::placeholder {
  color: rgba(255, 255, 255, 0.35);
}

/* ===== 单选按钮 ===== */
.auth-tabs .ivu-radio-wrapper {
  color: rgba(255, 255, 255, 0.8) !important;
}

.auth-tabs .ivu-radio-inner {
  border-color: rgba(0, 102, 255, 0.3) !important;
  background: rgba(0, 26, 102, 0.3) !important;
}

.auth-tabs .ivu-radio-checked .ivu-radio-inner {
  border-color: #0066ff !important;
  background-color: #0066ff !important;
}

/* ===== 复选框 ===== */
.auth-tabs .ivu-checkbox-wrapper {
  color: rgba(255, 255, 255, 0.8) !important;
}

.auth-tabs .ivu-checkbox-inner {
  border-color: rgba(0, 102, 255, 0.3) !important;
  background: rgba(0, 26, 102, 0.3) !important;
}

/* ===== 按钮样式 ===== */
.auth-tabs .ivu-btn-primary,
.auth-tabs .ivu-btn {
  background: linear-gradient(135deg, #0066ff, #0033cc) !important;
  border: none !important;
  box-shadow: 0 4px 15px rgba(0, 102, 255, 0.3);
  color: white !important;
  transition: all 0.3s;
}

.auth-tabs .ivu-btn-primary:hover,
.auth-tabs .ivu-btn:hover {
  box-shadow: 0 6px 20px rgba(0, 102, 255, 0.4);
  transform: translateY(-1px);
}

/* ===== 自动登录区域 ===== */
.demo-auto-login {
  margin-bottom: 24px;
  text-align: left;
}

.demo-auto-login a {
  float: right;
  color: rgba(0, 102, 255, 0.8);
  text-decoration: none;
}

.demo-auto-login a:hover {
  color: #0066ff;
}

/* ===== 注册提示气泡 ===== */
.demo-register .ivu-poptip,
.demo-register .ivu-poptip-rel {
  display: block;
}

.demo-register-tip {
  text-align: left;
}

.demo-register-tip-low {
  color: #ed4014;
}

.demo-register-tip-medium {
  color: #ff9900;
}

.demo-register-tip-strong {
  color: #19be6b;
}

.demo-register-tip-title {
  font-size: 14px;
}

.demo-register-tip-desc {
  white-space: initial;
  font-size: 14px;
  margin-top: 6px;
  color: rgba(255, 255, 255, 0.6);
}

/* ===== 分割线 ===== */
.auth-tabs + .ivu-divider {
  color: rgba(255, 255, 255, 0.3) !important;
  border-color: rgba(0, 102, 255, 0.1) !important;
}

/* ===== 标签文字 ===== */
.auth-tabs .ivu-tabs-tabpane {
  color: rgba(255, 255, 255, 0.7);
}

/* ===== PopTip 气泡背景 ===== */
.ivu-poptip-body {
  background: rgba(0, 26, 102, 0.95) !important;
  border: 1px solid rgba(0, 102, 255, 0.2) !important;
}

.ivu-poptip-arrow::after {
  border-right-color: rgba(0, 26, 102, 0.95) !important;
}
</style>