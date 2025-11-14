<template>
  <div class="profile-container">
    <el-row :gutter="20">
      <!-- 个人信息卡片 -->
      <el-col :span="24">
        <el-card class="profile-card">
          <template #header>
            <div class="card-header">
              <h3>个人信息</h3>
              <el-button type="primary" @click="editMode = !editMode">
                <el-icon><Edit /></el-icon>
                {{ editMode ? '取消编辑' : '编辑资料' }}
              </el-button>
            </div>
          </template>

          <div v-if="userStore.loading" class="loading-container">
            <el-skeleton :rows="5" animated />
          </div>

          <div v-else>
            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-width="100px"
              :disabled="!editMode"
            >
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="姓名" prop="name">
                    <el-input
                      v-model="profileForm.name"
                      placeholder="请输入姓名"
                    />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="年龄" prop="age">
                    <el-input-number
                      v-model="profileForm.age"
                      :min="1"
                      :max="120"
                      style="width: 100%"
                    />
                  </el-form-item>
                </el-col>
              </el-row>

              <el-form-item label="邮箱" prop="email">
                <el-input
                  v-model="profileForm.email"
                  placeholder="请输入邮箱"
                />
              </el-form-item>

              <el-form-item label="注册时间">
                <el-input v-model="registrationTime" disabled />
              </el-form-item>

              <el-form-item label="更新时间">
                <el-input v-model="updateTime" disabled />
              </el-form-item>

              <el-form-item v-if="editMode">
                <el-button
                  type="primary"
                  @click="handleSaveProfile"
                  :loading="saveLoading"
                >
                  保存
                </el-button>
                <el-button @click="handleCancelEdit">取消</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-card>
      </el-col>

      <!-- 头像设置卡片 -->
      <el-col :span="24">
        <el-card class="avatar-card">
          <template #header>
            <h3>头像设置</h3>
          </template>

          <div class="avatar-container">
            <el-avatar :size="120" :src="avatarUrl">
              <el-icon><User /></el-icon>
            </el-avatar>

            <div class="avatar-actions">
              <el-upload
                class="avatar-uploader"
                action="#"
                :show-file-list="false"
                :before-upload="beforeAvatarUpload"
                :http-request="handleAvatarUpload"
              >
                <el-button type="primary">更换头像</el-button>
              </el-upload>
              <p class="upload-tip">支持 JPG、PNG 格式，文件大小不超过 2MB</p>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 账户安全卡片 -->
      <el-col :span="24">
        <el-card class="security-card">
          <template #header>
            <h3>账户安全</h3>
          </template>

          <div class="security-items">
            <div class="security-item">
              <div class="security-info">
                <h4>登录密码</h4>
                <p>定期更换密码，保护账户安全</p>
              </div>
              <el-button type="primary" @click="showChangePasswordDialog">
                修改密码
              </el-button>
            </div>

            <div class="security-item">
              <div class="security-info">
                <h4>双因素认证</h4>
                <p>开启双因素认证，提高账户安全性</p>
              </div>
              <el-switch
                v-model="twoFactorEnabled"
                @change="handleTwoFactorChange"
              />
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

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
  import {
    ElMessage,
    type FormInstance,
    type FormRules,
    type UploadProps
  } from 'element-plus'
  import { Edit, User } from '@element-plus/icons-vue'
  import { useUserStore } from '@/stores/user'
  import { updateProfile, changePassword, uploadAvatar } from '@/api/auth'
  import dayjs from 'dayjs'
  import type { User as UserType } from '@/types/auth'

  const userStore = useUserStore()

  // 编辑模式
  const editMode = ref(false)
  const saveLoading = ref(false)

  // 表单引用
  const profileFormRef = ref<FormInstance>()
  const passwordFormRef = ref<FormInstance>()

  // 个人信息表单
  const profileForm = reactive<Partial<UserType>>({
    name: '',
    email: '',
    age: 18
  })

  // 表单验证规则
  const profileRules: FormRules = {
    name: [
      { required: true, message: '请输入姓名', trigger: 'blur' },
      {
        min: 2,
        max: 20,
        message: '姓名长度在 2 到 20 个字符',
        trigger: ['blur', 'change']
      }
    ],
    email: [
      { required: true, message: '请输入邮箱', trigger: 'blur' },
      {
        type: 'email',
        message: '请输入正确的邮箱格式',
        trigger: ['blur', 'change']
      }
    ],
    age: [
      { required: true, message: '请输入年龄', trigger: 'blur' },
      {
        type: 'number',
        message: '年龄必须为数字',
        trigger: ['blur', 'change']
      },
      {
        min: 1,
        max: 120,
        message: '年龄必须在1到120之间',
        trigger: ['blur', 'change']
      }
    ]
  }

  // 计算属性
  const registrationTime = computed(() => {
    if (!userStore.user?.createdAt) return ''
    return dayjs(userStore.user.createdAt).format('YYYY-MM-DD HH:mm:ss')
  })

  const updateTime = computed(() => {
    if (!userStore.user?.updatedAt) return ''
    return dayjs(userStore.user.updatedAt).format('YYYY-MM-DD HH:mm:ss')
  })

  // 头像相关
  const avatarUrl = ref('')

  // 账户安全相关
  const twoFactorEnabled = ref(false)

  // 修改密码相关
  const changePasswordVisible = ref(false)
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

  // 初始化表单数据
  const initProfileForm = () => {
    if (userStore.user) {
      profileForm.name = userStore.user.name
      profileForm.email = userStore.user.email
      profileForm.age = userStore.user.age

      // 初始化头像URL
      if (userStore.user.avatar) {
        avatarUrl.value = userStore.user.avatar
      }
    }
  }

  // 保存个人资料
  const handleSaveProfile = async () => {
    if (!profileFormRef.value) return

    try {
      await profileFormRef.value.validate()
      saveLoading.value = true

      // 调用更新用户信息的API
      const response = await updateProfile(profileForm)

      // 更新本地用户信息
      userStore.user = response.user

      ElMessage.success('个人资料已更新')
      editMode.value = false
    } catch (error: any) {
      console.error('更新个人资料失败:', error)
      ElMessage.error(error.response?.data?.message || '更新个人资料失败')
    } finally {
      saveLoading.value = false
    }
  }

  // 取消编辑
  const handleCancelEdit = () => {
    editMode.value = false
    initProfileForm()
  }

  // 头像上传前校验
  const beforeAvatarUpload: UploadProps['beforeUpload'] = file => {
    const isJPG = file.type === 'image/jpeg'
    const isPNG = file.type === 'image/png'
    const isLt2M = file.size / 1024 / 1024 < 2

    if (!isJPG && !isPNG) {
      ElMessage.error('头像只能是 JPG 或 PNG 格式!')
      return false
    }
    if (!isLt2M) {
      ElMessage.error('头像大小不能超过 2MB!')
      return false
    }
    return true
  }

  // 处理头像上传
  const handleAvatarUpload = async (options: any) => {
    const { file } = options

    try {
      // 调用上传头像的API
      const response = await uploadAvatar(file)

      // 更新头像URL
      avatarUrl.value = response.avatarUrl

      // 更新用户信息中的头像
      if (userStore.user) {
        userStore.user.avatar = response.avatarUrl
      }

      ElMessage.success('头像上传成功')
    } catch (error: any) {
      console.error('头像上传失败:', error)
      ElMessage.error(error.response?.data?.message || '头像上传失败')
    }
  }

  // 处理双因素认证开关
  const handleTwoFactorChange = (value: boolean) => {
    if (value) {
      ElMessage.info('双因素认证功能正在开发中')
      twoFactorEnabled.value = false
    } else {
      ElMessage.info('已关闭双因素认证')
    }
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

      // 调用修改密码的API
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      })

      ElMessage.success('密码修改成功')
      changePasswordVisible.value = false

      // 重置表单
      passwordForm.currentPassword = ''
      passwordForm.newPassword = ''
      passwordForm.confirmPassword = ''
    } catch (error: any) {
      console.error('修改密码失败:', error)
      ElMessage.error(error.response?.data?.message || '修改密码失败')
    } finally {
      passwordLoading.value = false
    }
  }

  // 组件挂载时初始化
  onMounted(async () => {
    // 确保用户信息已加载
    if (!userStore.user) {
      await userStore.fetchUserInfo()
    }

    // 初始化表单数据
    initProfileForm()
  })
</script>

<style scoped>
  .profile-container {
    padding: 0;
  }

  .profile-card,
  .avatar-card,
  .security-card {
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

  .loading-container {
    padding: 20px 0;
  }

  .avatar-container {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .avatar-actions {
    flex: 1;
  }

  .upload-tip {
    margin-top: 10px;
    color: #909399;
    font-size: 12px;
  }

  .security-items {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .security-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 0;
    border-bottom: 1px solid #f0f0f0;
  }

  .security-item:last-child {
    border-bottom: none;
  }

  .security-info h4 {
    margin: 0 0 5px;
  }

  .security-info p {
    margin: 0;
    color: #909399;
    font-size: 14px;
  }

  @media (max-width: 768px) {
    .avatar-container {
      flex-direction: column;
      align-items: flex-start;
    }

    .security-item {
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }
  }
</style>
