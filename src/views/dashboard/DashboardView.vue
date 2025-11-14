<template>
  <div class="dashboard-container">
    <el-container style="height: 100%">
      <!-- 侧边栏 -->
      <el-aside width="250px" class="dashboard-aside">
        <div class="user-profile">
          <el-avatar :size="80" :src="userAvatar">
            <el-icon><User /></el-icon>
          </el-avatar>
          <h3 v-if="userStore.user">{{ userStore.user.name }}</h3>
          <p v-if="userStore.user">{{ userStore.user.email }}</p>
        </div>

        <el-menu
          :default-active="activeMenu"
          class="dashboard-menu"
          @select="handleMenuSelect"
        >
          <el-menu-item index="dashboard">
            <el-icon><Odometer /></el-icon>
            <span>仪表板</span>
          </el-menu-item>
          <el-menu-item index="profile">
            <el-icon><User /></el-icon>
            <span>个人资料</span>
          </el-menu-item>
          <el-menu-item index="settings">
            <el-icon><Setting /></el-icon>
            <span>设置</span>
          </el-menu-item>
        </el-menu>

        <div class="logout-container">
          <el-button
            type="danger"
            plain
            @click="handleLogout"
            style="width: 100%"
          >
            <el-icon><SwitchButton /></el-icon>
            退出登录
          </el-button>
        </div>
      </el-aside>

      <!-- 主内容区 -->
      <el-main class="dashboard-main">
        <div v-if="activeMenu === 'dashboard'" class="dashboard-content">
          <el-row :gutter="20">
            <!-- 欢迎卡片 -->
            <el-col :span="24">
              <el-card class="welcome-card">
                <h2>欢迎回来，{{ userStore.user?.name }}！</h2>
                <p>今天是 {{ formatDate(new Date()) }}，很高兴再次见到您。</p>
              </el-card>
            </el-col>

            <!-- 统计卡片 -->
            <el-col
              :xs="24"
              :sm="12"
              :md="6"
              v-for="stat in stats"
              :key="stat.title"
            >
              <el-card class="stat-card">
                <div class="stat-content">
                  <el-icon :class="['stat-icon', stat.color]">
                    <component :is="stat.icon" />
                  </el-icon>
                  <div class="stat-info">
                    <div class="stat-value">{{ stat.value }}</div>
                    <div class="stat-title">{{ stat.title }}</div>
                  </div>
                </div>
              </el-card>
            </el-col>

            <!-- 用户信息卡片 -->
            <el-col :span="24">
              <el-card class="info-card">
                <template #header>
                  <div class="card-header">
                    <h3>个人信息</h3>
                    <el-button type="primary" @click="refreshUserInfo">
                      <el-icon><Refresh /></el-icon>
                      刷新
                    </el-button>
                  </div>
                </template>

                <div v-if="userStore.loading" class="loading-container">
                  <el-skeleton :rows="5" animated />
                </div>

                <div v-else-if="userStore.user" class="user-details">
                  <el-descriptions :column="2" border>
                    <el-descriptions-item label="用户ID">{{
                      userStore.user.id
                    }}</el-descriptions-item>
                    <el-descriptions-item label="姓名">{{
                      userStore.user.name
                    }}</el-descriptions-item>
                    <el-descriptions-item label="邮箱">{{
                      userStore.user.email
                    }}</el-descriptions-item>
                    <el-descriptions-item label="年龄">{{
                      userStore.user.age
                    }}</el-descriptions-item>
                    <el-descriptions-item label="注册时间">{{
                      formatDate(userStore.user.createdAt)
                    }}</el-descriptions-item>
                    <el-descriptions-item label="更新时间">{{
                      formatDate(userStore.user.updatedAt)
                    }}</el-descriptions-item>
                  </el-descriptions>
                </div>

                <div v-else class="error-container">
                  <el-result
                    icon="warning"
                    title="获取用户信息失败"
                    :sub-title="userStore.error || '未知错误'"
                  >
                    <template #extra>
                      <el-button type="primary" @click="refreshUserInfo"
                        >重试</el-button
                      >
                    </template>
                  </el-result>
                </div>
              </el-card>
            </el-col>

            <!-- 快捷操作 -->
            <el-col :span="24">
              <el-card class="actions-card">
                <template #header>
                  <h3>快捷操作</h3>
                </template>

                <div class="quick-actions">
                  <el-button type="primary" @click="navigateToProfile">
                    <el-icon><Edit /></el-icon>
                    编辑资料
                  </el-button>
                  <el-button type="success" @click="navigateToSettings">
                    <el-icon><Setting /></el-icon>
                    账户设置
                  </el-button>
                  <el-button type="info" @click="showChangePasswordDialog">
                    <el-icon><Key /></el-icon>
                    修改密码
                  </el-button>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </div>

        <!-- 个人资料页面 -->
        <div v-else-if="activeMenu === 'profile'" class="profile-content">
          <ProfileView />
        </div>

        <!-- 设置页面 -->
        <div v-else-if="activeMenu === 'settings'" class="settings-content">
          <SettingsView />
        </div>
      </el-main>
    </el-container>

    <!-- 修改密码对话框 -->
    <el-dialog v-model="changePasswordVisible" title="修改密码" width="400px">
      <el-form
        :model="passwordForm"
        :rules="passwordRules"
        ref="passwordFormRef"
        label-width="80px"
      >
        <el-form-item label="当前密码" prop="currentPassword">
          <el-input
            v-model="passwordForm.currentPassword"
            type="password"
            show-password
          />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            show-password
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            show-password
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="changePasswordVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="handleChangePassword"
          :loading="passwordLoading"
          >确定</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, computed, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import {
    User,
    Odometer,
    Setting,
    SwitchButton,
    Refresh,
    Edit,
    Key
  } from '@element-plus/icons-vue'
  import { useAuthStore } from '@/stores/auth'
  import { useUserStore } from '@/stores/user'
  import dayjs from 'dayjs'
  import ProfileView from './ProfileView.vue'
  import SettingsView from './SettingsView.vue'

  const router = useRouter()
  const authStore = useAuthStore()
  const userStore = useUserStore()

  // 当前激活的菜单
  const activeMenu = ref('dashboard')

  // 用户头像
  const userAvatar = computed(() => {
    // 这里可以返回用户头像URL，如果没有则返回null
    return null
  })

  // 统计数据
  const stats = ref([
    { title: '登录次数', value: '12', icon: 'Odometer', color: 'primary' },
    { title: '账户状态', value: '正常', icon: 'User', color: 'success' },
    { title: '注册天数', value: '30', icon: 'Calendar', color: 'warning' },
    { title: '安全等级', value: '高', icon: 'Lock', color: 'info' }
  ])

  // 修改密码相关
  const changePasswordVisible = ref(false)
  const passwordFormRef = ref<FormInstance>()
  const passwordLoading = ref(false)
  const passwordForm = reactive({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const validateConfirmPassword = (rule: any, value: any, callback: any) => {
    console.log(rule)
    if (value !== passwordForm.newPassword) {
      callback(new Error('两次输入的密码不一致'))
    } else {
      callback()
    }
  }

  const passwordRules: FormRules = {
    currentPassword: [
      { required: true, message: '请输入当前密码', trigger: 'blur' }
    ],
    newPassword: [
      { required: true, message: '请输入新密码', trigger: 'blur' },
      {
        min: 6,
        message: '密码长度不能少于6个字符',
        trigger: ['blur', 'change']
      }
    ],
    confirmPassword: [
      { required: true, message: '请再次输入新密码', trigger: 'blur' },
      { validator: validateConfirmPassword, trigger: ['blur', 'change'] }
    ]
  }

  // 格式化日期
  const formatDate = (dateString: string | Date) => {
    return dayjs(dateString).format('YYYY-MM-DD HH:mm:ss')
  }

  // 刷新用户信息
  const refreshUserInfo = async () => {
    const success = await userStore.fetchUserInfo()
    if (success) {
      ElMessage.success('用户信息已更新')
    } else {
      ElMessage.error('获取用户信息失败')
    }
  }

  // 退出登录
  const handleLogout = async () => {
    await authStore.logout()
    ElMessage.success('已退出登录')
    router.push('/login')
  }

  // 菜单选择处理
  const handleMenuSelect = (index: string) => {
    activeMenu.value = index
  }

  // 导航到个人资料
  const navigateToProfile = () => {
    activeMenu.value = 'profile'
  }

  // 导航到设置
  const navigateToSettings = () => {
    activeMenu.value = 'settings'
  }

  // 显示修改密码对话框
  const showChangePasswordDialog = () => {
    changePasswordVisible.value = true
  }

  // 处理修改密码
  const handleChangePassword = async () => {
    if (!passwordFormRef.value) return

    try {
      await passwordFormRef.value.validate()
      passwordLoading.value = true

      // 这里应该调用修改密码的API
      // await changePassword(passwordForm);

      ElMessage.success('密码修改成功')
      changePasswordVisible.value = false

      // 重置表单
      passwordForm.currentPassword = ''
      passwordForm.newPassword = ''
      passwordForm.confirmPassword = ''
    } catch (error) {
      console.error('修改密码失败:', error)
    } finally {
      passwordLoading.value = false
    }
  }

  // 组件挂载时获取用户信息
  onMounted(() => {
    refreshUserInfo()
  })
</script>

<style scoped>
  .dashboard-container {
    height: 100%;
    overflow: hidden;
  }

  .dashboard-aside {
    background-color: #f5f7fa;
    border-right: 1px solid #e4e7ed;
    display: flex;
    flex-direction: column;
  }

  .user-profile {
    padding: 20px;
    text-align: center;
    border-bottom: 1px solid #e4e7ed;
  }

  .user-profile h3 {
    margin: 10px 0 5px;
  }

  .user-profile p {
    margin: 0;
    color: #909399;
    font-size: 14px;
  }

  .dashboard-menu {
    flex: 1;
    border-right: none;
  }

  .logout-container {
    padding: 15px;
    border-top: 1px solid #e4e7ed;
  }

  .dashboard-main {
    padding: 20px;
    overflow-y: auto;
    background-color: #f0f2f5;
  }

  .welcome-card {
    margin-bottom: 20px;
  }

  .welcome-card h2 {
    margin-top: 0;
    color: #409eff;
  }

  .stat-card {
    margin-bottom: 20px;
  }

  .stat-content {
    display: flex;
    align-items: center;
  }

  .stat-icon {
    font-size: 40px;
    margin-right: 15px;
  }

  .stat-icon.primary {
    color: #409eff;
  }

  .stat-icon.success {
    color: #67c23a;
  }

  .stat-icon.warning {
    color: #e6a23c;
  }

  .stat-icon.info {
    color: #909399;
  }

  .stat-info {
    flex: 1;
  }

  .stat-value {
    font-size: 24px;
    font-weight: bold;
    margin-bottom: 5px;
  }

  .stat-title {
    color: #909399;
    font-size: 14px;
  }

  .info-card {
    margin-bottom: 20px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .card-header h3 {
    margin: 0;
  }

  .user-details {
    padding: 10px 0;
  }

  .loading-container {
    padding: 20px 0;
  }

  .error-container {
    padding: 20px 0;
  }

  .actions-card {
    margin-bottom: 20px;
  }

  .quick-actions {
    display: flex;
    gap: 15px;
    flex-wrap: wrap;
  }

  @media (max-width: 768px) {
    .dashboard-container {
      flex-direction: column;
    }

    .dashboard-aside {
      width: 100% !important;
      height: auto;
    }

    .quick-actions {
      flex-direction: column;
    }

    .quick-actions .el-button {
      width: 100%;
    }
  }
</style>
