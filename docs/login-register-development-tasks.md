# 前端登录注册功能开发任务指南

## 项目概述

本项目基于 Vue 3 + TypeScript + Vite 开发前端登录注册功能，与 NestJS 后端 API 进行交互。后端已实现完整的用户认证系统，包括双 Token 机制（Access Token 和 Refresh Token）。

## 后端 API 分析

### 认证相关接口

1. **用户注册**
   - 接口：`POST /auth/register`
   - 请求体：`{ name, email, password, age }`
   - 响应：`{ user, accessToken, refreshToken }`

2. **用户登录**
   - 接口：`POST /auth/login`
   - 请求体：`{ email, password }`
   - 响应：`{ user, accessToken, refreshToken }`

3. **刷新 Token**
   - 接口：`POST /auth/refresh`
   - 请求体：`{ refreshToken }`
   - 响应：`{ accessToken, refreshToken }`

4. **获取用户信息**
   - 接口：`GET /auth/profile`
   - 请求头：`Authorization: Bearer <accessToken>`
   - 响应：`{ message, user }`

### 双 Token 机制

- Access Token：有效期 1 小时，用于访问受保护的接口
- Refresh Token：有效期 7 天，用于刷新 Access Token
- Token 轮换：每次刷新都会生成新的 Refresh Token

## 开发任务步骤

### 第一阶段：项目基础设置

#### 任务 1.1：安装必要依赖

**目标**：安装登录注册功能所需的核心依赖

**具体步骤**：
1. 使用 pnpm 安装以下依赖：
   - 路由管理：`vue-router`
   - 状态管理：`pinia`
   - HTTP 请求：`axios`
   - UI 组件库：`element-plus`
   - 表单验证：`@vueuse/core`
   - 日期处理：`dayjs`
   - 图标库：`@element-plus/icons-vue`

**预期成果**：
- package.json 中包含所有必要依赖
- pnpm-lock.yaml 文件更新
- 依赖安装成功，无错误

#### 任务 1.2：项目结构搭建

**目标**：创建合理的项目目录结构

**具体步骤**：
1. 在 src 目录下创建以下目录结构：
   ```
   src/
   ├── api/          # API 请求模块
   ├── assets/       # 静态资源
   ├── components/   # 公共组件
   ├── layouts/      # 布局组件
   ├── router/       # 路由配置
   ├── stores/       # Pinia 状态管理
   ├── styles/       # 全局样式
   ├── types/        # TypeScript 类型定义
   ├── utils/        # 工具函数
   └── views/        # 页面组件
       ├── auth/      # 认证相关页面
       └── dashboard/ # 仪表板页面
   ```

2. 创建基础文件：
   - `api/auth.ts` - 认证相关 API
   - `api/request.ts` - Axios 请求封装
   - `router/index.ts` - 路由配置
   - `stores/auth.ts` - 认证状态管理
   - `stores/user.ts` - 用户状态管理
   - `types/auth.ts` - 认证相关类型定义
   - `utils/token.ts` - Token 管理工具
   - `utils/storage.ts` - 本地存储工具

**预期成果**：
- 完整的项目目录结构
- 基础文件创建完成
- 项目结构清晰，便于后续开发

#### 任务 1.3：TypeScript 类型定义

**目标**：定义登录注册功能所需的 TypeScript 类型

**具体步骤**：
1. 在 `types/auth.ts` 中定义以下类型：
   ```typescript
   // 用户相关类型
   export interface User {
     id: number;
     name: string;
     email: string;
     age: number;
     createdAt: string;
     updatedAt: string;
   }

   // 登录请求类型
   export interface LoginRequest {
     email: string;
     password: string;
   }

   // 注册请求类型
   export interface RegisterRequest {
     name: string;
     email: string;
     password: string;
     age: number;
   }

   // 认证响应类型
   export interface AuthResponse {
     user: User;
     accessToken: string;
     refreshToken: string;
   }

   // 刷新 Token 请求类型
   export interface RefreshTokenRequest {
     refreshToken: string;
   }

   // 刷新 Token 响应类型
   export interface RefreshTokenResponse {
     accessToken: string;
     refreshToken: string;
   }
   ```

2. 在 `types/common.ts` 中定义通用类型：
   ```typescript
   // API 响应基础类型
   export interface ApiResponse<T = any> {
     code: number;
     message: string;
     data: T;
   }

   // 表单验证错误类型
   export interface FormError {
     field: string;
     message: string;
   }
   ```

**预期成果**：
- 完整的 TypeScript 类型定义
- 类型覆盖所有 API 请求和响应
- 类型定义清晰，便于开发时使用

### 第二阶段：核心功能实现

#### 任务 2.1：HTTP 请求封装

**目标**：封装 Axios 请求，处理认证和错误

**具体步骤**：
1. 在 `api/request.ts` 中创建 Axios 实例：
   ```typescript
   import axios from 'axios';
   import { ElMessage } from 'element-plus';
   import { getToken, removeToken } from '@/utils/token';
   import router from '@/router';

   // 创建 Axios 实例
   const request = axios.create({
     baseURL: 'http://localhost:3000', // 后端 API 基础地址
     timeout: 10000, // 请求超时时间
     headers: {
       'Content-Type': 'application/json',
     },
   });

   // 请求拦截器：添加 Token
   request.interceptors.request.use(
     (config) => {
       const token = getToken();
       if (token) {
         config.headers.Authorization = `Bearer ${token}`;
       }
       return config;
     },
     (error) => {
       return Promise.reject(error);
     }
   );

   // 响应拦截器：处理错误和 Token 过期
   request.interceptors.response.use(
     (response) => {
       return response.data;
     },
     async (error) => {
       // 处理 401 错误（Token 过期）
       if (error.response?.status === 401) {
         // 尝试刷新 Token
         try {
           const refreshToken = getRefreshToken();
           if (refreshToken) {
             const response = await axios.post('http://localhost:3000/auth/refresh', {
               refreshToken,
             });
             
             const { accessToken, refreshToken: newRefreshToken } = response.data;
             setToken(accessToken);
             setRefreshToken(newRefreshToken);
             
             // 重新发送原请求
             error.config.headers.Authorization = `Bearer ${accessToken}`;
             return request(error.config);
           }
         } catch (refreshError) {
           // 刷新 Token 失败，跳转到登录页
           removeToken();
           router.push('/login');
           ElMessage.error('登录已过期，请重新登录');
         }
       }
       
       // 显示错误信息
       const message = error.response?.data?.message || '请求失败';
       ElMessage.error(message);
       
       return Promise.reject(error);
     }
   );

   export default request;
   ```

2. 在 `utils/token.ts` 中创建 Token 管理工具：
   ```typescript
   // Token 存储键名
   const ACCESS_TOKEN_KEY = 'access_token';
   const REFRESH_TOKEN_KEY = 'refresh_token';

   // 获取 Access Token
   export function getToken(): string | null {
     return localStorage.getItem(ACCESS_TOKEN_KEY);
   }

   // 设置 Access Token
   export function setToken(token: string): void {
     localStorage.setItem(ACCESS_TOKEN_KEY, token);
   }

   // 移除 Access Token
   export function removeToken(): void {
     localStorage.removeItem(ACCESS_TOKEN_KEY);
   }

   // 获取 Refresh Token
   export function getRefreshToken(): string | null {
     return localStorage.getItem(REFRESH_TOKEN_KEY);
   }

   // 设置 Refresh Token
   export function setRefreshToken(token: string): void {
     localStorage.setItem(REFRESH_TOKEN_KEY, token);
   }

   // 移除 Refresh Token
   export function removeRefreshToken(): void {
     localStorage.removeItem(REFRESH_TOKEN_KEY);
   }

   // 清除所有 Token
   export function clearTokens(): void {
     removeToken();
     removeRefreshToken();
   }
   ```

**预期成果**：
- 完整的 Axios 请求封装
- 自动添加 Token 到请求头
- 自动处理 Token 过期和刷新
- 统一的错误处理机制

#### 任务 2.2：认证 API 实现

**目标**：实现与后端认证接口交互的 API 函数

**具体步骤**：
1. 在 `api/auth.ts` 中实现认证相关 API：
   ```typescript
   import request from './request';
   type { LoginRequest, RegisterRequest, AuthResponse, RefreshTokenRequest, RefreshTokenResponse } from '@/types/auth';

   // 用户登录
   export function login(data: LoginRequest): Promise<AuthResponse> {
     return request.post('/auth/login', data);
   }

   // 用户注册
   export function register(data: RegisterRequest): Promise<AuthResponse> {
     return request.post('/auth/register', data);
   }

   // 刷新 Token
   export function refreshToken(data: RefreshTokenRequest): Promise<RefreshTokenResponse> {
     return request.post('/auth/refresh', data);
   }

   // 获取用户信息
   export function getUserInfo(): Promise<{ message: string; user: any }> {
     return request.get('/auth/profile');
   }

   // 用户登出
   export function logout(): Promise<void> {
     return new Promise((resolve) => {
       // 清除本地 Token
       clearTokens();
       resolve();
     });
   }
   ```

**预期成果**：
- 完整的认证 API 函数
- API 函数与后端接口对应
- 类型安全的 API 调用

#### 任务 2.3：状态管理实现

**目标**：使用 Pinia 实现认证和用户状态管理

**具体步骤**：
1. 在 `stores/auth.ts` 中实现认证状态管理：
   ```typescript
   import { defineStore } from 'pinia';
   import { login, register, refreshToken, logout as apiLogout } from '@/api/auth';
   type { LoginRequest, RegisterRequest, AuthResponse } from '@/types/auth';
   import { setToken, setRefreshToken, clearTokens, getToken, getRefreshToken } from '@/utils/token';

   interface AuthState {
     isAuthenticated: boolean;
     loading: boolean;
     error: string | null;
   }

   export const useAuthStore = defineStore('auth', {
     state: (): AuthState => ({
       isAuthenticated: !!getToken(),
       loading: false,
       error: null,
     }),

     actions: {
       // 用户登录
       async login(credentials: LoginRequest): Promise<boolean> {
         this.loading = true;
         this.error = null;
         
         try {
           const response: AuthResponse = await login(credentials);
           
           // 保存 Token
           setToken(response.accessToken);
           setRefreshToken(response.refreshToken);
           
           // 更新状态
           this.isAuthenticated = true;
           
           return true;
         } catch (error: any) {
           this.error = error.response?.data?.message || '登录失败';
           return false;
         } finally {
           this.loading = false;
         }
       },

       // 用户注册
       async register(userData: RegisterRequest): Promise<boolean> {
         this.loading = true;
         this.error = null;
         
         try {
           const response: AuthResponse = await register(userData);
           
           // 保存 Token
           setToken(response.accessToken);
           setRefreshToken(response.refreshToken);
           
           // 更新状态
           this.isAuthenticated = true;
           
           return true;
         } catch (error: any) {
           this.error = error.response?.data?.message || '注册失败';
           return false;
         } finally {
           this.loading = false;
         }
       },

       // 刷新 Token
       async refreshAccessToken(): Promise<boolean> {
         const refreshTk = getRefreshToken();
         if (!refreshTk) {
           return false;
         }
         
         try {
           const response = await refreshToken({ refreshToken: refreshTk });
           
           // 保存新 Token
           setToken(response.accessToken);
           setRefreshToken(response.refreshToken);
           
           return true;
         } catch (error) {
           // 刷新失败，清除 Token
           clearTokens();
           this.isAuthenticated = false;
           return false;
         }
       },

       // 用户登出
       async logout(): Promise<void> {
         this.loading = true;
         
         try {
           await apiLogout();
         } finally {
           // 清除 Token 和状态
           clearTokens();
           this.isAuthenticated = false;
           this.loading = false;
         }
       },

       // 初始化认证状态
       initAuth(): void {
         const token = getToken();
         this.isAuthenticated = !!token;
       },
     },
   });
   ```

2. 在 `stores/user.ts` 中实现用户状态管理：
   ```typescript
   import { defineStore } from 'pinia';
   import { getUserInfo } from '@/api/auth';
   type { User } from '@/types/auth';

   interface UserState {
     user: User | null;
     loading: boolean;
     error: string | null;
   }

   export const useUserStore = defineStore('user', {
     state: (): UserState => ({
       user: null,
       loading: false,
       error: null,
     }),

     actions: {
       // 获取用户信息
       async fetchUserInfo(): Promise<boolean> {
         this.loading = true;
         this.error = null;
         
         try {
           const response = await getUserInfo();
           this.user = response.user;
           return true;
         } catch (error: any) {
           this.error = error.response?.data?.message || '获取用户信息失败';
           return false;
         } finally {
           this.loading = false;
         }
       },

       // 清除用户信息
       clearUser(): void {
         this.user = null;
         this.error = null;
       },
     },
   });
   ```

**预期成果**：
- 完整的认证状态管理
- 完整的用户状态管理
- 状态与 API 调用集成
- 错误处理和加载状态

### 第三阶段：UI 组件实现

#### 任务 3.1：路由配置

**目标**：配置应用路由，实现路由守卫

**具体步骤**：
1. 在 `router/index.ts` 中配置路由：
   ```typescript
   import { createRouter, createWebHistory } from 'vue-router';
   import { useAuthStore } from '@/stores/auth';
   
   const router = createRouter({
     history: createWebHistory(),
     routes: [
       {
         path: '/',
         redirect: '/dashboard',
       },
       {
         path: '/login',
         name: 'Login',
         component: () => import('@/views/auth/LoginView.vue'),
         meta: { requiresGuest: true },
       },
       {
         path: '/register',
         name: 'Register',
         component: () => import('@/views/auth/RegisterView.vue'),
         meta: { requiresGuest: true },
       },
       {
         path: '/dashboard',
         name: 'Dashboard',
         component: () => import('@/views/dashboard/DashboardView.vue'),
         meta: { requiresAuth: true },
       },
       {
         path: '/profile',
         name: 'Profile',
         component: () => import('@/views/dashboard/ProfileView.vue'),
         meta: { requiresAuth: true },
       },
     ],
   });

   // 路由守卫
   router.beforeEach((to, from, next) => {
     const authStore = useAuthStore();
     
     // 初始化认证状态
     authStore.initAuth();
     
     // 需要认证的路由
     if (to.meta.requiresAuth && !authStore.isAuthenticated) {
       next('/login');
       return;
     }
     
     // 访客路由（已登录用户不能访问）
     if (to.meta.requiresGuest && authStore.isAuthenticated) {
       next('/dashboard');
       return;
     }
     
     next();
   });

   export default router;
   ```

**预期成果**：
- 完整的路由配置
- 路由守卫实现
- 路由元信息配置

#### 任务 3.2：登录页面实现

**目标**：创建用户登录页面，包含表单验证和错误处理

**具体步骤**：
1. 在 `views/auth/LoginView.vue` 中实现登录页面：
   ```vue
   <template>
     <div class="login-container">
       <el-card class="login-card">
         <template #header>
           <h2 class="login-title">用户登录</h2>
         </template>
         
         <el-form
           ref="loginFormRef"
           :model="loginForm"
           :rules="loginRules"
           label-width="80px"
           @submit.prevent="handleLogin"
         >
           <el-form-item label="邮箱" prop="email">
             <el-input
               v-model="loginForm.email"
               type="email"
               placeholder="请输入邮箱"
               :prefix-icon="Message"
               clearable
             />
           </el-form-item>
           
           <el-form-item label="密码" prop="password">
             <el-input
               v-model="loginForm.password"
               type="password"
               placeholder="请输入密码"
               :prefix-icon="Lock"
               show-password
               clearable
               @keyup.enter="handleLogin"
             />
           </el-form-item>
           
           <el-form-item>
             <el-button
               type="primary"
               :loading="authStore.loading"
               @click="handleLogin"
               style="width: 100%"
             >
               登录
             </el-button>
           </el-form-item>
         </el-form>
         
         <div class="login-footer">
           <span>还没有账号？</span>
           <router-link to="/register">立即注册</router-link>
         </div>
       </el-card>
     </div>
   </template>

   <script setup lang="ts">
   import { ref, reactive } from 'vue';
   import { useRouter } from 'vue-router';
   import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
   import { Message, Lock } from '@element-plus/icons-vue';
   import { useAuthStore } from '@/stores/auth';
   import type { LoginRequest } from '@/types/auth';

   const router = useRouter();
   const authStore = useAuthStore();
   const loginFormRef = ref<FormInstance>();

   const loginForm = reactive<LoginRequest>({
     email: '',
     password: '',
   });

   const loginRules: FormRules = {
     email: [
       { required: true, message: '请输入邮箱', trigger: 'blur' },
       { type: 'email', message: '请输入正确的邮箱格式', trigger: ['blur', 'change'] },
     ],
     password: [
       { required: true, message: '请输入密码', trigger: 'blur' },
       { min: 6, message: '密码长度不能少于6个字符', trigger: ['blur', 'change'] },
     ],
   };

   const handleLogin = async () => {
     if (!loginFormRef.value) return;
     
     try {
       await loginFormRef.value.validate();
       
       const success = await authStore.login(loginForm);
       
       if (success) {
         ElMessage.success('登录成功');
         router.push('/dashboard');
       } else {
         ElMessage.error(authStore.error || '登录失败');
       }
     } catch (error) {
       console.error('表单验证失败:', error);
     }
   };
   </script>

   <style scoped>
   .login-container {
     display: flex;
     justify-content: center;
     align-items: center;
     min-height: 100vh;
     background-color: #f5f5f5;
   }

   .login-card {
     width: 400px;
   }

   .login-title {
     text-align: center;
     margin: 0;
     color: #409eff;
   }

   .login-footer {
     text-align: center;
     margin-top: 20px;
     font-size: 14px;
     color: #666;
   }

   .login-footer a {
     color: #409eff;
     text-decoration: none;
   }

   .login-footer a:hover {
     text-decoration: underline;
   }
   </style>
   ```

**预期成果**：
- 完整的登录页面 UI
- 表单验证功能
- 错误处理和提示
- 响应式设计

#### 任务 3.3：注册页面实现

**目标**：创建用户注册页面，包含表单验证和错误处理

**具体步骤**：
1. 在 `views/auth/RegisterView.vue` 中实现注册页面：
   ```vue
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
           @submit.prevent="handleRegister"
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
               v-model="confirmPassword"
               type="password"
               placeholder="请再次输入密码"
               :prefix-icon="Lock"
               show-password
               clearable
               @keyup.enter="handleRegister"
             />
           </el-form-item>
           
           <el-form-item label="年龄" prop="age">
             <el-input-number
               v-model="registerForm.age"
               :min="0"
               :max="120"
               placeholder="请输入年龄"
               style="width: 100%"
             />
           </el-form-item>
           
           <el-form-item>
             <el-button
               type="primary"
               :loading="authStore.loading"
               @click="handleRegister"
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
   import { ref, reactive } from 'vue';
   import { useRouter } from 'vue-router';
   import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
   import { User, Message, Lock } from '@element-plus/icons-vue';
   import { useAuthStore } from '@/stores/auth';
   import type { RegisterRequest } from '@/types/auth';

   const router = useRouter();
   const authStore = useAuthStore();
   const registerFormRef = ref<FormInstance>();
   const confirmPassword = ref('');

   const registerForm = reactive<RegisterRequest>({
     name: '',
     email: '',
     password: '',
     age: 0,
   });

   const validateConfirmPassword = (rule: any, value: any, callback: any) => {
     if (value !== registerForm.password) {
       callback(new Error('两次输入的密码不一致'));
     } else {
       callback();
     }
   };

   const registerRules: FormRules = {
     name: [
       { required: true, message: '请输入姓名', trigger: 'blur' },
       { min: 2, max: 20, message: '姓名长度在 2 到 20 个字符', trigger: ['blur', 'change'] },
     ],
     email: [
       { required: true, message: '请输入邮箱', trigger: 'blur' },
       { type: 'email', message: '请输入正确的邮箱格式', trigger: ['blur', 'change'] },
     ],
     password: [
       { required: true, message: '请输入密码', trigger: 'blur' },
       { min: 6, message: '密码长度不能少于6个字符', trigger: ['blur', 'change'] },
     ],
     confirmPassword: [
       { required: true, message: '请再次输入密码', trigger: 'blur' },
       { validator: validateConfirmPassword, trigger: ['blur', 'change'] },
     ],
     age: [
       { required: true, message: '请输入年龄', trigger: 'blur' },
       { type: 'number', min: 0, max: 120, message: '年龄必须在 0 到 120 之间', trigger: ['blur', 'change'] },
     ],
   };

   const handleRegister = async () => {
     if (!registerFormRef.value) return;
     
     try {
       await registerFormRef.value.validate();
       
       const success = await authStore.register(registerForm);
       
       if (success) {
         ElMessage.success('注册成功');
         router.push('/dashboard');
       } else {
         ElMessage.error(authStore.error || '注册失败');
       }
     } catch (error) {
       console.error('表单验证失败:', error);
     }
   };
   </script>

   <style scoped>
   .register-container {
     display: flex;
     justify-content: center;
     align-items: center;
     min-height: 100vh;
     background-color: #f5f5f5;
     padding: 20px;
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
   ```

**预期成果**：
- 完整的注册页面 UI
- 表单验证功能（包括密码确认）
- 错误处理和提示
- 响应式设计

#### 任务 3.4：仪表板页面实现

**目标**：创建登录后的仪表板页面，显示用户信息

**具体步骤**：
1. 在 `views/dashboard/DashboardView.vue` 中实现仪表板页面：
   ```vue
   <template>
     <div class="dashboard-container">
       <el-container>
         <el-header class="dashboard-header">
           <div class="header-left">
             <h1>仪表板</h1>
           </div>
           <div class="header-right">
             <el-dropdown @command="handleCommand">
               <span class="user-info">
                 <el-avatar :size="32" :icon="UserFilled" />
                 <span class="username">{{ userStore.user?.name || '用户' }}</span>
                 <el-icon class="el-icon--right">
                   <arrow-down />
                 </el-icon>
               </span>
               <template #dropdown>
                 <el-dropdown-menu>
                   <el-dropdown-item command="profile">个人资料</el-dropdown-item>
                   <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                 </el-dropdown-menu>
               </template>
             </el-dropdown>
           </div>
         </el-header>
         
         <el-main class="dashboard-main">
           <el-row :gutter="20">
             <el-col :span="24">
               <el-card>
                 <template #header>
                   <div class="card-header">
                     <span>欢迎回来，{{ userStore.user?.name }}！</span>
                   </div>
                 </template>
                 <div class="welcome-content">
                   <p>您已成功登录系统。</p>
                   <p>登录邮箱：{{ userStore.user?.email }}</p>
                   <p>注册时间：{{ formatDate(userStore.user?.createdAt) }}</p>
                 </div>
               </el-card>
             </el-col>
           </el-row>
           
           <el-row :gutter="20" style="margin-top: 20px;">
             <el-col :span="8">
               <el-card class="stat-card">
                 <div class="stat-item">
                   <el-icon class="stat-icon" color="#409EFF">
                     <User />
                   </el-icon>
                   <div class="stat-content">
                     <div class="stat-title">用户姓名</div>
                     <div class="stat-value">{{ userStore.user?.name }}</div>
                   </div>
                 </div>
               </el-card>
             </el-col>
             
             <el-col :span="8">
               <el-card class="stat-card">
                 <div class="stat-item">
                   <el-icon class="stat-icon" color="#67C23A">
                     <Message />
                   </el-icon>
                   <div class="stat-content">
                     <div class="stat-title">用户邮箱</div>
                     <div class="stat-value">{{ userStore.user?.email }}</div>
                   </div>
                 </div>
               </el-card>
             </el-col>
             
             <el-col :span="8">
               <el-card class="stat-card">
                 <div class="stat-item">
                   <el-icon class="stat-icon" color="#E6A23C">
                     <Calendar />
                   </el-icon>
                   <div class="stat-content">
                     <div class="stat-title">用户年龄</div>
                     <div class="stat-value">{{ userStore.user?.age }}</div>
                   </div>
                 </div>
               </el-card>
             </el-col>
           </el-row>
         </el-main>
       </el-container>
     </div>
   </template>

   <script setup lang="ts">
   import { ref, onMounted } from 'vue';
   import { useRouter } from 'vue-router';
   import { ElMessage, ElMessageBox } from 'element-plus';
   import { UserFilled, ArrowDown, User, Message, Calendar } from '@element-plus/icons-vue';
   import { useAuthStore } from '@/stores/auth';
   import { useUserStore } from '@/stores/user';
   import dayjs from 'dayjs';

   const router = useRouter();
   const authStore = useAuthStore();
   const userStore = useUserStore();

   const formatDate = (dateString?: string) => {
     if (!dateString) return '未知';
     return dayjs(dateString).format('YYYY-MM-DD HH:mm:ss');
   };

   const handleCommand = async (command: string) => {
     if (command === 'profile') {
       router.push('/profile');
     } else if (command === 'logout') {
       try {
         await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
           confirmButtonText: '确定',
           cancelButtonText: '取消',
           type: 'warning',
         });
         
         await authStore.logout();
         userStore.clearUser();
         ElMessage.success('已退出登录');
         router.push('/login');
       } catch (error) {
         // 用户取消操作
       }
     }
   };

   onMounted(async () => {
     if (!userStore.user) {
       await userStore.fetchUserInfo();
     }
   });
   </script>

   <style scoped>
   .dashboard-container {
     height: 100vh;
   }

   .dashboard-header {
     display: flex;
     justify-content: space-between;
     align-items: center;
     background-color: #fff;
     box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
     padding: 0 20px;
   }

   .header-left h1 {
     margin: 0;
     font-size: 20px;
     color: #333;
   }

   .header-right {
     display: flex;
     align-items: center;
   }

   .user-info {
     display: flex;
     align-items: center;
     cursor: pointer;
   }

   .username {
     margin: 0 8px;
   }

   .dashboard-main {
     background-color: #f5f5f5;
     padding: 20px;
   }

   .card-header {
     font-weight: bold;
   }

   .welcome-content {
     line-height: 1.8;
   }

   .stat-card {
     margin-bottom: 20px;
   }

   .stat-item {
     display: flex;
     align-items: center;
   }

   .stat-icon {
     font-size: 24px;
     margin-right: 12px;
   }

   .stat-content {
     flex: 1;
   }

   .stat-title {
     font-size: 14px;
     color: #666;
     margin-bottom: 4px;
   }

   .stat-value {
     font-size: 16px;
     font-weight: bold;
     color: #333;
   }
   </style>
   ```

**预期成果**：
- 完整的仪表板页面 UI
- 用户信息展示
- 用户下拉菜单
- 退出登录功能

#### 任务 3.5：个人资料页面实现

**目标**：创建用户个人资料页面，展示详细信息

**具体步骤**：
1. 在 `views/dashboard/ProfileView.vue` 中实现个人资料页面：
   ```vue
   <template>
     <div class="profile-container">
       <el-card class="profile-card">
         <template #header>
           <div class="card-header">
             <span>个人资料</span>
             <el-button type="primary" @click="goBack">返回</el-button>
           </div>
         </template>
         
         <div v-if="userStore.loading" class="loading-container">
           <el-skeleton :rows="5" animated />
         </div>
         
         <div v-else-if="userStore.error" class="error-container">
           <el-alert
             title="获取用户信息失败"
             :description="userStore.error"
             type="error"
             show-icon
             :closable="false"
           />
           <div class="error-actions">
             <el-button type="primary" @click="refreshUserInfo">重试</el-button>
           </div>
         </div>
         
         <div v-else-if="userStore.user" class="profile-content">
           <el-descriptions :column="2" border>
             <el-descriptions-item label="用户ID">
               {{ userStore.user.id }}
             </el-descriptions-item>
             <el-descriptions-item label="用户姓名">
               {{ userStore.user.name }}
             </el-descriptions-item>
             <el-descriptions-item label="用户邮箱">
               {{ userStore.user.email }}
             </el-descriptions-item>
             <el-descriptions-item label="用户年龄">
               {{ userStore.user.age }}
             </el-descriptions-item>
             <el-descriptions-item label="注册时间">
               {{ formatDate(userStore.user.createdAt) }}
             </el-descriptions-item>
             <el-descriptions-item label="更新时间">
               {{ formatDate(userStore.user.updatedAt) }}
             </el-descriptions-item>
           </el-descriptions>
         </div>
       </el-card>
     </div>
   </template>

   <script setup lang="ts">
   import { onMounted } from 'vue';
   import { useRouter } from 'vue-router';
   import { useUserStore } from '@/stores/user';
   import dayjs from 'dayjs';

   const router = useRouter();
   const userStore = useUserStore();

   const formatDate = (dateString?: string) => {
     if (!dateString) return '未知';
     return dayjs(dateString).format('YYYY-MM-DD HH:mm:ss');
   };

   const goBack = () => {
     router.go(-1);
   };

   const refreshUserInfo = async () => {
     await userStore.fetchUserInfo();
   };

   onMounted(async () => {
     await userStore.fetchUserInfo();
   });
   </script>

   <style scoped>
   .profile-container {
     padding: 20px;
   }

   .profile-card {
     max-width: 800px;
     margin: 0 auto;
   }

   .card-header {
     display: flex;
     justify-content: space-between;
     align-items: center;
   }

   .loading-container,
   .error-container {
     padding: 20px 0;
   }

   .error-actions {
     margin-top: 20px;
     text-align: center;
   }

   .profile-content {
     padding: 20px 0;
   }
   </style>
   ```

**预期成果**：
- 完整的个人资料页面 UI
- 用户详细信息展示
- 加载状态和错误处理
- 返回按钮功能

### 第四阶段：应用集成与优化

#### 任务 4.1：主应用集成

**目标**：将所有组件集成到主应用中

**具体步骤**：
1. 更新 `main.ts`：
   ```typescript
   import { createApp } from 'vue';
   import { createPinia } from 'pinia';
   import ElementPlus from 'element-plus';
   import 'element-plus/dist/index.css';
   import * as ElementPlusIconsVue from '@element-plus/icons-vue';
   
   import App from './App.vue';
   import router from './router';
   import './style.css';

   const app = createApp(App);

   // 注册 Element Plus 图标
   for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
     app.component(key, component);
   }

   app.use(createPinia());
   app.use(router);
   app.use(ElementPlus);

   app.mount('#app');
   ```

2. 更新 `App.vue`：
   ```vue
   <template>
     <router-view />
   </template>

   <script setup lang="ts">
   // 应用根组件
   </script>

   <style>
   #app {
     font-family: Avenir, Helvetica, Arial, sans-serif;
     -webkit-font-smoothing: antialiased;
     -moz-osx-font-smoothing: grayscale;
     color: #2c3e50;
   }
   </style>
   ```

**预期成果**：
- 主应用集成所有组件
- Element Plus 和图标库正确注册
- 应用可以正常运行

#### 任务 4.2：全局样式优化

**目标**：添加全局样式，优化用户体验

**具体步骤**：
1. 更新 `style.css`：
   ```css
   /* 全局样式重置 */
   * {
     margin: 0;
     padding: 0;
     box-sizing: border-box;
   }

   html, body {
     height: 100%;
     font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif;
     font-size: 14px;
     color: #333;
     background-color: #f5f5f5;
   }

   /* 滚动条样式 */
   ::-webkit-scrollbar {
     width: 8px;
     height: 8px;
   }

   ::-webkit-scrollbar-track {
     background: #f1f1f1;
     border-radius: 4px;
   }

   ::-webkit-scrollbar-thumb {
     background: #c1c1c1;
     border-radius: 4px;
   }

   ::-webkit-scrollbar-thumb:hover {
     background: #a8a8a8;
   }

   /* 链接样式 */
   a {
     color: #409eff;
     text-decoration: none;
     transition: color 0.3s;
   }

   a:hover {
     color: #66b1ff;
   }

   /* 卡片阴影效果 */
   .el-card {
     box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
     transition: box-shadow 0.3s;
   }

   .el-card:hover {
     box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.12);
   }

   /* 表单样式优化 */
   .el-form-item {
     margin-bottom: 22px;
   }

   .el-button {
     transition: all 0.3s;
   }

   /* 响应式布局 */
   @media (max-width: 768px) {
     .el-col-sm-24 {
       width: 100%;
     }
   }
   ```

**预期成果**：
- 全局样式优化
- 响应式设计支持
- 用户体验提升

#### 任务 4.3：Token 自动刷新机制

**目标**：实现 Token 自动刷新，提升用户体验

**具体步骤**：
1. 创建 `utils/autoRefresh.ts`：
   ```typescript
   import { useAuthStore } from '@/stores/auth';
   import { getToken, getRefreshToken } from '@/utils/token';

   // Token 刷新间隔（5分钟）
   const REFRESH_INTERVAL = 5 * 60 * 1000;

   // Token 刷新定时器
   let refreshTimer: NodeJS.Timeout | null = null;

   // 启动 Token 自动刷新
   export function startTokenRefresh() {
     // 清除现有定时器
     stopTokenRefresh();
     
     // 检查是否有 Token
     const token = getToken();
     const refreshToken = getRefreshToken();
     
     if (!token || !refreshToken) {
       return;
     }
     
     // 设置定时器
     refreshTimer = setInterval(async () => {
       const authStore = useAuthStore();
       await authStore.refreshAccessToken();
     }, REFRESH_INTERVAL);
   }

   // 停止 Token 自动刷新
   export function stopTokenRefresh() {
     if (refreshTimer) {
       clearInterval(refreshTimer);
       refreshTimer = null;
     }
   }

   // 重置 Token 刷新定时器
   export function resetTokenRefresh() {
     stopTokenRefresh();
     startTokenRefresh();
   }
   ```

2. 在 `router/index.ts` 中集成自动刷新：
   ```typescript
   import { startTokenRefresh, stopTokenRefresh } from '@/utils/autoRefresh';

   // 路由守卫
   router.beforeEach((to, from, next) => {
     const authStore = useAuthStore();
     
     // 初始化认证状态
     authStore.initAuth();
     
     // 需要认证的路由
     if (to.meta.requiresAuth && !authStore.isAuthenticated) {
       stopTokenRefresh();
       next('/login');
       return;
     }
     
     // 访客路由（已登录用户不能访问）
     if (to.meta.requiresGuest && authStore.isAuthenticated) {
       startTokenRefresh();
       next('/dashboard');
       return;
     }
     
     // 已认证用户访问受保护路由，启动 Token 刷新
     if (to.meta.requiresAuth && authStore.isAuthenticated) {
       startTokenRefresh();
     }
     
     next();
   });
   ```

3. 在 `stores/auth.ts` 中集成自动刷新：
   ```typescript
   import { resetTokenRefresh } from '@/utils/autoRefresh';

   // 在登录成功后调用
   async login(credentials: LoginRequest): Promise<boolean> {
     // ... 原有代码 ...
     
     if (success) {
       resetTokenRefresh();
     }
     
     return success;
   }

   // 在注册成功后调用
   async register(userData: RegisterRequest): Promise<boolean> {
     // ... 原有代码 ...
     
     if (success) {
       resetTokenRefresh();
     }
     
     return success;
   }

   // 在登出后调用
   async logout(): Promise<void> {
     // ... 原有代码 ...
     stopTokenRefresh();
   }
   ```

**预期成果**：
- Token 自动刷新机制
- 用户体验提升
- Token 过期自动处理

#### 任务 4.4：错误处理优化

**目标**：优化全局错误处理，提供更好的用户体验

**具体步骤**：
1. 创建 `utils/errorHandler.ts`：
   ```typescript
   import { ElMessage } from 'element-plus';

   // 错误类型枚举
   export enum ErrorType {
     NETWORK_ERROR = 'NETWORK_ERROR',
     AUTH_ERROR = 'AUTH_ERROR',
     VALIDATION_ERROR = 'VALIDATION_ERROR',
     SERVER_ERROR = 'SERVER_ERROR',
     UNKNOWN_ERROR = 'UNKNOWN_ERROR',
   }

   // 错误信息映射
   const errorMessages: Record<ErrorType, string> = {
     [ErrorType.NETWORK_ERROR]: '网络连接失败，请检查网络设置',
     [ErrorType.AUTH_ERROR]: '认证失败，请重新登录',
     [ErrorType.VALIDATION_ERROR]: '数据验证失败，请检查输入',
     [ErrorType.SERVER_ERROR]: '服务器错误，请稍后再试',
     [ErrorType.UNKNOWN_ERROR]: '未知错误，请联系管理员',
   };

   // 获取错误类型
   export function getErrorType(error: any): ErrorType {
     if (!error.response) {
       return ErrorType.NETWORK_ERROR;
     }
     
     const status = error.response.status;
     
     if (status === 401 || status === 403) {
       return ErrorType.AUTH_ERROR;
     }
     
     if (status >= 400 && status < 500) {
       return ErrorType.VALIDATION_ERROR;
     }
     
     if (status >= 500) {
       return ErrorType.SERVER_ERROR;
     }
     
     return ErrorType.UNKNOWN_ERROR;
   }

   // 获取错误消息
   export function getErrorMessage(error: any): string {
     // 如果服务器返回了错误消息，优先使用
     if (error.response?.data?.message) {
       return error.response.data.message;
     }
     
     // 否则使用预设的错误消息
     const errorType = getErrorType(error);
     return errorMessages[errorType];
   }

   // 显示错误消息
   export function showError(error: any): void {
     const message = getErrorMessage(error);
     ElMessage.error(message);
   }

   // 全局错误处理
   export function handleGlobalError(error: any): void {
     console.error('全局错误:', error);
     showError(error);
   }
   ```

2. 在 `main.ts` 中注册全局错误处理：
   ```typescript
   import { handleGlobalError } from './utils/errorHandler';

   // 全局错误处理
   app.config.errorHandler = (err, instance, info) => {
     handleGlobalError(err);
   };

   // 未捕获的 Promise 错误
   window.addEventListener('unhandledrejection', (event) => {
     handleGlobalError(event.reason);
     event.preventDefault();
   });
   ```

**预期成果**：
- 全局错误处理机制
- 友好的错误提示
- 错误分类和处理

### 第五阶段：测试与部署

#### 任务 5.1：功能测试

**目标**：测试所有功能，确保系统正常运行

**具体步骤**：
1. 测试用户注册功能：
   - 访问 `/register` 路由
   - 填写注册表单（包括各种边界情况）
   - 验证表单验证功能
   - 验证注册成功后跳转到仪表板

2. 测试用户登录功能：
   - 访问 `/login` 路由
   - 使用已注册账号登录
   - 验证表单验证功能
   - 验证登录成功后跳转到仪表板

3. 测试路由守卫：
   - 未登录时访问受保护路由，应重定向到登录页
   - 已登录时访问登录/注册页，应重定向到仪表板

4. 测试 Token 自动刷新：
   - 登录后等待 Token 过期
   - 执行需要认证的操作，验证 Token 自动刷新

5. 测试用户信息展示：
   - 验证仪表板页面用户信息正确显示
   - 验证个人资料页面详细信息正确显示

6. 测试退出登录：
   - 验证退出登录后清除 Token
   - 验证退出登录后重定向到登录页

**预期成果**：
- 所有功能正常工作
- 用户体验流畅
- 错误处理正确

#### 任务 5.2：性能优化

**目标**：优化应用性能，提升用户体验

**具体步骤**：
1. 优化资源加载：
   - 使用路由懒加载
   - 压缩图片资源
   - 启用 Gzip 压缩

2. 优化代码结构：
   - 提取公共组件
   - 减少不必要的重渲染
   - 优化状态管理

3. 优化用户体验：
   - 添加加载状态
   - 优化动画效果
   - 提高响应速度

**预期成果**：
- 应用加载速度提升
- 用户交互更流畅
- 资源使用更高效

#### 任务 5.3：部署准备

**目标**：准备应用部署，确保生产环境正常运行

**具体步骤**：
1. 配置环境变量：
   - 创建生产环境配置文件
   - 配置 API 基础地址
   - 配置其他环境相关设置

2. 构建生产版本：
   - 运行构建命令
   - 检查构建结果
   - 修复构建错误

3. 部署配置：
   - 配置 Web 服务器
   - 设置缓存策略
   - 配置 HTTPS

**预期成果**：
- 生产环境配置完成
- 应用可以正常部署
- 部署文档准备完成

## 总结

通过以上任务步骤，我们将完成一个完整的 Vue 3 + TypeScript + Vite 前端登录注册功能，包括：

1. 项目基础设置和依赖安装
2. TypeScript 类型定义
3. HTTP 请求封装和 Token 管理
4. 认证 API 和状态管理
5. 登录/注册页面和仪表板页面
6. 路由守卫和权限控制
7. Token 自动刷新机制
8. 全局错误处理
9. 样式优化和响应式设计
10. 功能测试和性能优化

每个任务都有明确的目标、具体步骤和预期成果，便于开发人员按照步骤进行开发，并确保每个阶段都有可展示的成果。