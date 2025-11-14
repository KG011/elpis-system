<template>
  <div class="settings-container">
    <el-row :gutter="20">
      <!-- 基本设置卡片 -->
      <el-col :span="24">
        <el-card class="settings-card">
          <template #header>
            <h3>基本设置</h3>
          </template>

          <el-form :model="basicSettings" label-width="120px">
            <el-form-item label="网站名称">
              <el-input
                v-model="basicSettings.siteName"
                placeholder="请输入网站名称"
              />
            </el-form-item>

            <el-form-item label="网站描述">
              <el-input
                v-model="basicSettings.siteDescription"
                type="textarea"
                rows="3"
                placeholder="请输入网站描述"
              />
            </el-form-item>

            <el-form-item label="网站关键词">
              <el-input
                v-model="basicSettings.siteKeywords"
                placeholder="请输入网站关键词，多个关键词用逗号分隔"
              />
            </el-form-item>

            <el-form-item label="网站备案号">
              <el-input
                v-model="basicSettings.icpNumber"
                placeholder="请输入网站备案号"
              />
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                @click="handleSaveBasicSettings"
                :loading="basicSettingsLoading"
              >
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 通知设置卡片 -->
      <el-col :span="24">
        <el-card class="settings-card">
          <template #header>
            <h3>通知设置</h3>
          </template>

          <el-form :model="notificationSettings" label-width="120px">
            <el-form-item label="邮件通知">
              <el-switch v-model="notificationSettings.emailNotification" />
              <span class="form-item-tip">接收系统邮件通知</span>
            </el-form-item>

            <el-form-item label="短信通知">
              <el-switch v-model="notificationSettings.smsNotification" />
              <span class="form-item-tip">接收系统短信通知</span>
            </el-form-item>

            <el-form-item label="系统通知">
              <el-switch v-model="notificationSettings.systemNotification" />
              <span class="form-item-tip">接收系统内通知</span>
            </el-form-item>

            <el-form-item label="营销通知">
              <el-switch v-model="notificationSettings.marketingNotification" />
              <span class="form-item-tip">接收营销活动通知</span>
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                @click="handleSaveNotificationSettings"
                :loading="notificationSettingsLoading"
              >
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 隐私设置卡片 -->
      <el-col :span="24">
        <el-card class="settings-card">
          <template #header>
            <h3>隐私设置</h3>
          </template>

          <el-form :model="privacySettings" label-width="120px">
            <el-form-item label="个人资料可见性">
              <el-select
                v-model="privacySettings.profileVisibility"
                placeholder="请选择"
              >
                <el-option label="所有人可见" value="public" />
                <el-option label="仅好友可见" value="friends" />
                <el-option label="仅自己可见" value="private" />
              </el-select>
            </el-form-item>

            <el-form-item label="在线状态可见">
              <el-switch v-model="privacySettings.onlineStatusVisible" />
              <span class="form-item-tip">允许他人查看您的在线状态</span>
            </el-form-item>

            <el-form-item label="搜索引擎收录">
              <el-switch v-model="privacySettings.searchEngineIndexing" />
              <span class="form-item-tip">允许搜索引擎收录您的公开信息</span>
            </el-form-item>

            <el-form-item label="数据分析">
              <el-switch v-model="privacySettings.analyticsEnabled" />
              <span class="form-item-tip"
                >允许系统分析您的使用数据以改进服务</span
              >
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                @click="handleSavePrivacySettings"
                :loading="privacySettingsLoading"
              >
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 系统设置卡片 -->
      <el-col :span="24">
        <el-card class="settings-card">
          <template #header>
            <h3>系统设置</h3>
          </template>

          <el-form :model="systemSettings" label-width="120px">
            <el-form-item label="语言">
              <el-select v-model="systemSettings.language" placeholder="请选择">
                <el-option label="简体中文" value="zh-CN" />
                <el-option label="繁体中文" value="zh-TW" />
                <el-option label="English" value="en-US" />
              </el-select>
            </el-form-item>

            <el-form-item label="时区">
              <el-select v-model="systemSettings.timezone" placeholder="请选择">
                <el-option label="北京时间 (GMT+8)" value="Asia/Shanghai" />
                <el-option label="东京时间 (GMT+9)" value="Asia/Tokyo" />
                <el-option label="纽约时间 (GMT-5)" value="America/New_York" />
                <el-option label="伦敦时间 (GMT+0)" value="Europe/London" />
              </el-select>
            </el-form-item>

            <el-form-item label="主题">
              <el-radio-group v-model="systemSettings.theme">
                <el-radio label="light">浅色主题</el-radio>
                <el-radio label="dark">深色主题</el-radio>
                <el-radio label="auto">跟随系统</el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="自动保存">
              <el-switch v-model="systemSettings.autoSave" />
              <span class="form-item-tip">自动保存草稿和编辑内容</span>
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                @click="handleSaveSystemSettings"
                :loading="systemSettingsLoading"
              >
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 危险操作卡片 -->
      <el-col :span="24">
        <el-card class="danger-card">
          <template #header>
            <h3>危险操作</h3>
          </template>

          <div class="danger-items">
            <div class="danger-item">
              <div class="danger-info">
                <h4>清空缓存</h4>
                <p>清空所有本地缓存数据，可能影响系统性能</p>
              </div>
              <el-button type="warning" @click="handleClearCache"
                >清空缓存</el-button
              >
            </div>

            <div class="danger-item">
              <div class="danger-info">
                <h4>重置设置</h4>
                <p>重置所有设置为默认值，此操作不可恢复</p>
              </div>
              <el-button type="warning" @click="handleResetSettings"
                >重置设置</el-button
              >
            </div>

            <div class="danger-item">
              <div class="danger-info">
                <h4>删除账户</h4>
                <p>永久删除您的账户和所有相关数据，此操作不可恢复</p>
              </div>
              <el-button type="danger" @click="handleDeleteAccount"
                >删除账户</el-button
              >
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive, onMounted } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'

  // 基本设置
  const basicSettings = reactive({
    siteName: 'Elpis System',
    siteDescription: '一个现代化的管理系统',
    siteKeywords: '管理系统,Vue3,Element Plus',
    icpNumber: ''
  })

  const basicSettingsLoading = ref(false)

  // 通知设置
  const notificationSettings = reactive({
    emailNotification: true,
    smsNotification: false,
    systemNotification: true,
    marketingNotification: false
  })

  const notificationSettingsLoading = ref(false)

  // 隐私设置
  const privacySettings = reactive({
    profileVisibility: 'public',
    onlineStatusVisible: true,
    searchEngineIndexing: true,
    analyticsEnabled: true
  })

  const privacySettingsLoading = ref(false)

  // 系统设置
  const systemSettings = reactive({
    language: 'zh-CN',
    timezone: 'Asia/Shanghai',
    theme: 'light',
    autoSave: true
  })

  const systemSettingsLoading = ref(false)

  // 保存基本设置
  const handleSaveBasicSettings = async () => {
    basicSettingsLoading.value = true
    try {
      // 这里应该调用保存基本设置的API
      // await saveBasicSettings(basicSettings);

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000))

      ElMessage.success('基本设置已保存')
    } catch (error) {
      console.error('保存基本设置失败:', error)
      ElMessage.error('保存基本设置失败')
    } finally {
      basicSettingsLoading.value = false
    }
  }

  // 保存通知设置
  const handleSaveNotificationSettings = async () => {
    notificationSettingsLoading.value = true
    try {
      // 这里应该调用保存通知设置的API
      // await saveNotificationSettings(notificationSettings);

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000))

      ElMessage.success('通知设置已保存')
    } catch (error) {
      console.error('保存通知设置失败:', error)
      ElMessage.error('保存通知设置失败')
    } finally {
      notificationSettingsLoading.value = false
    }
  }

  // 保存隐私设置
  const handleSavePrivacySettings = async () => {
    privacySettingsLoading.value = true
    try {
      // 这里应该调用保存隐私设置的API
      // await savePrivacySettings(privacySettings);

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000))

      ElMessage.success('隐私设置已保存')
    } catch (error) {
      console.error('保存隐私设置失败:', error)
      ElMessage.error('保存隐私设置失败')
    } finally {
      privacySettingsLoading.value = false
    }
  }

  // 保存系统设置
  const handleSaveSystemSettings = async () => {
    systemSettingsLoading.value = true
    try {
      // 这里应该调用保存系统设置的API
      // await saveSystemSettings(systemSettings);

      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1000))

      ElMessage.success('系统设置已保存')
    } catch (error) {
      console.error('保存系统设置失败:', error)
      ElMessage.error('保存系统设置失败')
    } finally {
      systemSettingsLoading.value = false
    }
  }

  // 清空缓存
  const handleClearCache = () => {
    ElMessageBox.confirm(
      '确定要清空所有缓存吗？此操作可能影响系统性能。',
      '确认清空缓存',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
      .then(async () => {
        try {
          // 这里应该调用清空缓存的API
          // await clearCache();

          // 模拟API调用
          await new Promise(resolve => setTimeout(resolve, 1000))

          ElMessage.success('缓存已清空')
        } catch (error) {
          console.error('清空缓存失败:', error)
          ElMessage.error('清空缓存失败')
        }
      })
      .catch(() => {
        // 用户取消操作
      })
  }

  // 重置设置
  const handleResetSettings = () => {
    ElMessageBox.confirm(
      '确定要重置所有设置为默认值吗？此操作不可恢复。',
      '确认重置设置',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
      .then(async () => {
        try {
          // 这里应该调用重置设置的API
          // await resetSettings();

          // 模拟API调用
          await new Promise(resolve => setTimeout(resolve, 1000))

          // 重置本地设置
          Object.assign(basicSettings, {
            siteName: 'Elpis System',
            siteDescription: '一个现代化的管理系统',
            siteKeywords: '管理系统,Vue3,Element Plus',
            icpNumber: ''
          })

          Object.assign(notificationSettings, {
            emailNotification: true,
            smsNotification: false,
            systemNotification: true,
            marketingNotification: false
          })

          Object.assign(privacySettings, {
            profileVisibility: 'public',
            onlineStatusVisible: true,
            searchEngineIndexing: true,
            analyticsEnabled: true
          })

          Object.assign(systemSettings, {
            language: 'zh-CN',
            timezone: 'Asia/Shanghai',
            theme: 'light',
            autoSave: true
          })

          ElMessage.success('设置已重置为默认值')
        } catch (error) {
          console.error('重置设置失败:', error)
          ElMessage.error('重置设置失败')
        }
      })
      .catch(() => {
        // 用户取消操作
      })
  }

  // 删除账户
  const handleDeleteAccount = () => {
    ElMessageBox.confirm(
      '确定要删除您的账户吗？此操作将永久删除您的账户和所有相关数据，且不可恢复。',
      '确认删除账户',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'error'
      }
    )
      .then(async () => {
        try {
          // 这里应该调用删除账户的API
          // await deleteAccount();

          // 模拟API调用
          await new Promise(resolve => setTimeout(resolve, 1000))

          ElMessage.success('账户已删除')

          // 跳转到登录页面
          window.location.href = '/login'
        } catch (error) {
          console.error('删除账户失败:', error)
          ElMessage.error('删除账户失败')
        }
      })
      .catch(() => {
        // 用户取消操作
      })
  }

  // 组件挂载时初始化
  onMounted(() => {
    // 这里可以从API加载用户的设置
    // loadUserSettings();
  })
</script>

<style scoped>
  .settings-container {
    padding: 0;
  }

  .settings-card,
  .danger-card {
    margin-bottom: 20px;
  }

  .settings-card h3,
  .danger-card h3 {
    margin: 0;
  }

  .form-item-tip {
    margin-left: 10px;
    color: #909399;
    font-size: 12px;
  }

  .danger-items {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .danger-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 0;
    border-bottom: 1px solid #f0f0f0;
  }

  .danger-item:last-child {
    border-bottom: none;
  }

  .danger-info h4 {
    margin: 0 0 5px;
  }

  .danger-info p {
    margin: 0;
    color: #909399;
    font-size: 14px;
  }

  @media (max-width: 768px) {
    .danger-item {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }
  }
</style>
