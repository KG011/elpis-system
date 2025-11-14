import { test, expect } from '@playwright/test'

test.describe('用户注册功能测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/register')
  })

  test('正常注册流程', async ({ page }) => {
    // 生成随机邮箱以避免重复
    const randomEmail = `test${Date.now()}@example.com`

    // 填写注册表单
    await page.fill('[placeholder="请输入姓名"]', '测试用户')
    await page.fill('[placeholder="请输入邮箱"]', randomEmail)
    await page.fill('[placeholder="请输入密码"]', '123456')
    await page.fill('[placeholder="请输入确认密码"]', '123456')
    await page.fill('[placeholder="请输入年龄"]', '25')

    // 点击注册按钮
    await page.click('button:has-text("注册")')

    // 等待注册成功
    await expect(page.locator('text=注册成功')).toBeVisible({ timeout: 10000 })

    // 验证是否跳转到仪表板
    await expect(page).toHaveURL('http://localhost:5173/dashboard')
  })

  test('邮箱格式验证', async ({ page }) => {
    // 填写无效邮箱格式
    await page.fill('[placeholder="请输入姓名"]', '测试用户')
    await page.fill('[placeholder="请输入邮箱"]', 'invalid-email')
    await page.fill('[placeholder="请输入密码"]', '123456')
    await page.fill('[placeholder="请输入确认密码"]', '123456')
    await page.fill('[placeholder="请输入年龄"]', '25')

    // 尝试提交表单
    await page.click('button:has-text("注册")')

    // 验证是否显示邮箱格式错误
    await expect(page.locator('text=请输入正确的邮箱格式')).toBeVisible()
  })

  test('密码长度验证', async ({ page }) => {
    // 填写少于6位的密码
    await page.fill('[placeholder="请输入姓名"]', '测试用户')
    await page.fill('[placeholder="请输入邮箱"]', 'test@example.com')
    await page.fill('[placeholder="请输入密码"]', '123')
    await page.fill('[placeholder="请输入确认密码"]', '123')
    await page.fill('[placeholder="请输入年龄"]', '25')

    // 尝试提交表单
    await page.click('button:has-text("注册")')

    // 验证是否显示密码长度错误
    await expect(page.locator('text=密码长度不能少于6个字符')).toBeVisible()
  })

  test('密码一致性验证', async ({ page }) => {
    // 填写不一致的密码
    await page.fill('[placeholder="请输入姓名"]', '测试用户')
    await page.fill('[placeholder="请输入邮箱"]', 'test@example.com')
    await page.fill('[placeholder="请输入密码"]', '123456')
    await page.fill('[placeholder="请输入确认密码"]', '654321')
    await page.fill('[placeholder="请输入年龄"]', '25')

    // 尝试提交表单
    await page.click('button:has-text("注册")')

    // 验证是否显示密码不一致错误
    await expect(page.locator('text=两次输入的密码不一致')).toBeVisible()
  })
})

test.describe('用户登录功能测试', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/login')
  })

  test('正常登录流程', async ({ page }) => {
    // 使用已注册的用户登录
    await page.fill('[placeholder="请输入邮箱"]', 'test@example.com')
    await page.fill('[placeholder="请输入密码"]', '123456')

    // 点击登录按钮
    await page.click('button:has-text("登录")')

    // 等待登录成功
    await expect(page.locator('text=登录成功')).toBeVisible({ timeout: 10000 })

    // 验证是否跳转到仪表板
    await expect(page).toHaveURL('http://localhost:5173/dashboard')
  })

  test('错误密码登录', async ({ page }) => {
    // 使用错误的密码登录
    await page.fill('[placeholder="请输入邮箱"]', 'test@example.com')
    await page.fill('[placeholder="请输入密码"]', 'wrongpassword')

    // 点击登录按钮
    await page.click('button:has-text("登录")')

    // 验证是否显示登录失败消息
    await expect(page.locator('text=登录失败')).toBeVisible({ timeout: 10000 })
  })

  test('表单验证', async ({ page }) => {
    // 不输入任何信息，直接点击登录按钮
    await page.click('button:has-text("登录")')

    // 验证是否显示邮箱必填提示
    await expect(page.locator('text=请输入邮箱')).toBeVisible()

    // 输入无效邮箱格式
    await page.fill('[placeholder="请输入邮箱"]', 'invalid-email')
    await page.click('button:has-text("登录")')

    // 验证是否显示邮箱格式错误
    await expect(page.locator('text=请输入正确的邮箱格式')).toBeVisible()
  })
})

test.describe('路由守卫功能测试', () => {
  test('未登录访问受保护路由', async ({ page }) => {
    // 清除本地存储
    await page.context().clearCookies()
    await page.evaluate(() => localStorage.clear())

    // 直接访问仪表板页面
    await page.goto('http://localhost:5173/dashboard')

    // 验证是否跳转到登录页面
    await expect(page).toHaveURL('http://localhost:5173/login')
  })

  test('已登录访问访客路由', async ({ page }) => {
    // 先登录
    await page.goto('http://localhost:5173/login')
    await page.fill('[placeholder="请输入邮箱"]', 'test@example.com')
    await page.fill('[placeholder="请输入密码"]', '123456')
    await page.click('button:has-text("登录")')

    // 等待登录成功
    await expect(page.locator('text=登录成功')).toBeVisible({ timeout: 10000 })

    // 尝试访问登录页面
    await page.goto('http://localhost:5173/login')

    // 验证是否跳转到仪表板页面
    await expect(page).toHaveURL('http://localhost:5173/dashboard')
  })
})

test.describe('Token刷新机制测试', () => {
  test('Token自动刷新', async ({ page }) => {
    // 先登录
    await page.goto('http://localhost:5173/login')
    await page.fill('[placeholder="请输入邮箱"]', 'test@example.com')
    await page.fill('[placeholder="请输入密码"]', '123456')
    await page.click('button:has-text("登录")')

    // 等待登录成功
    await expect(page.locator('text=登录成功')).toBeVisible({ timeout: 10000 })

    // 模拟Token即将过期（修改本地存储中的Token）
    await page.evaluate(() => {
      const token = localStorage.getItem('access_token')
      if (token) {
        // 解析JWT Token的payload部分
        const payload = JSON.parse(atob(token.split('.')[1]))
        // 修改exp为当前时间+10秒（即将过期）
        payload.exp = Math.floor(Date.now() / 1000) + 10
        // 重新构造Token
        const newToken = `${token.split('.')[0]}.${btoa(JSON.stringify(payload))}.${token.split('.')[2]}`
        localStorage.setItem('access_token', newToken)
      }
    })

    // 等待Token过期
    await page.waitForTimeout(15000)

    // 执行需要认证的操作（访问用户资料页面）
    await page.goto('http://localhost:5173/profile')

    // 验证页面是否正常加载（没有跳转到登录页面）
    await expect(page).not.toHaveURL('http://localhost:5173/login')
  })

  test('刷新Token失败处理', async ({ page }) => {
    // 先登录
    await page.goto('http://localhost:5173/login')
    await page.fill('[placeholder="请输入邮箱"]', 'test@example.com')
    await page.fill('[placeholder="请输入密码"]', '123456')
    await page.click('button:has-text("登录")')

    // 等待登录成功
    await expect(page.locator('text=登录成功')).toBeVisible({ timeout: 10000 })

    // 清除刷新Token
    await page.evaluate(() => localStorage.removeItem('refresh_token'))

    // 执行需要认证的操作
    await page.goto('http://localhost:5173/profile')

    // 等待一段时间让刷新Token机制尝试刷新
    await page.waitForTimeout(5000)

    // 验证是否跳转到登录页面
    await expect(page).toHaveURL('http://localhost:5173/login')
  })
})
