<!--
 * @Author: lichenghao 1660831196@qq.com
 * @Date: 2025-11-14 11:04:31
 * @LastEditors: lichenghao 1660831196@qq.com
 * @LastEditTime: 2025-11-14 14:56:55
 * @FilePath: \NestJs\elpis-system\src\views\auth\RegisterView.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="register-container">
    <el-card class="register-card">
      <template #header>
        <h2 class="register-title">用户注册</h2>
      </template>

      <el-form
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        label-width="80px"
      >
        <el-form-item label="姓名" prop="name">
          <el-input
            v-model="registerForm.name"
            placeholder="请输入姓名"
            :prefix-icon="User"
            clearable
          />
        </el-form-item>

        <el-form-item label="邮箱" prop="email">
          <el-input
            v-model="registerForm.email"
            type="email"
            placeholder="请输入邮箱"
            :prefix-icon="Message"
            clearable
          />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="请输入密码"
            :prefix-icon="Lock"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            :prefix-icon="Lock"
            show-password
            clearable
          />
        </el-form-item>

        <el-form-item label="年龄" prop="age">
          <el-input-number
            v-model="registerForm.age"
            :min="1"
            :max="120"
            placeholder="请输入年龄"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            native-type="submit"
            :loading="authStore.loading"
            @click.prevent="handleRegister"
            style="width: 100%"
          >
            注册
          </el-button>
        </el-form-item>
      </el-form>

      <div class="register-footer">
        <span>已有账号？</span>
        <router-link to="/login">立即登录</router-link>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
  import { ref, reactive } from 'vue'
  import { useRouter } from 'vue-router'
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { User, Message, Lock } from '@element-plus/icons-vue'
  import { useAuthStore } from '@/stores/auth'
  import type { RegisterRequest } from '@/types/auth'

  const router = useRouter()
  const authStore = useAuthStore()
  const registerFormRef = ref<FormInstance>()

  const registerForm = reactive<RegisterRequest & { confirmPassword: string }>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: 18
  })

  const validateConfirmPassword = (rule: any, value: any, callback: any) => {
    console.log(rule)

    if (value !== registerForm.password) {
      callback(new Error('两次输入的密码不一致'))
    } else {
      callback()
    }
  }

  const registerRules: FormRules = {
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
    password: [
      { required: true, message: '请输入密码', trigger: 'blur' },
      {
        min: 6,
        message: '密码长度不能少于6个字符',
        trigger: ['blur', 'change']
      }
    ],
    confirmPassword: [
      { required: true, message: '请再次输入密码', trigger: 'blur' },
      { validator: validateConfirmPassword, trigger: ['blur', 'change'] }
    ],
    age: [
      { required: true, message: '请输入年龄', trigger: 'blur' },
      {
        type: 'number',
        message: '年龄必须为数字',
        trigger: ['blur', 'change']
      }
    ]
  }

  const handleRegister = async () => {
    if (!registerFormRef.value) return

    try {
      console.log('开始注册流程')
      await registerFormRef.value.validate()
      console.log('表单验证通过')

      // 从registerForm中排除confirmPassword字段
      // eslint-disable-next-line no-unused-vars
      const { confirmPassword, ...registerData } = registerForm
      console.log('准备发送注册数据:', registerData)

      const success = await authStore.register(registerData)
      console.log('注册结果:', success)

      if (success) {
        ElMessage.success('注册成功')
        router.push('/dashboard')
      } else {
        ElMessage.error(authStore.error || '注册失败')
      }
    } catch (error) {
      console.error('注册过程中发生错误:', error)
    }
  }
</script>

<style scoped>
  .register-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background-color: #f5f5f5;
  }

  .register-card {
    width: 400px;
  }

  .register-title {
    text-align: center;
    margin: 0;
    color: #409eff;
  }

  .register-footer {
    text-align: center;
    margin-top: 20px;
    font-size: 14px;
    color: #666;
  }

  .register-footer a {
    color: #409eff;
    text-decoration: none;
  }

  .register-footer a:hover {
    text-decoration: underline;
  }
</style>
