# API 设计方案模板

## 1. 接口概览

### RESTful 设计原则
- 使用 HTTP 方法表示操作
- 使用复数名词表示资源
- 使用状态码表示结果

## 2. 认证授权

### JWT Token
```
Authorization: Bearer <token>
```

### 刷新机制
- Access Token: 15分钟
- Refresh Token: 7天

## 3. 响应格式

### 成功响应
```json
{
  "code": 200,
  "data": {},
  "message": "success"
}
```

### 错误响应
```json
{
  "code": 400,
  "error": "参数错误",
  "details": []
}
```

## 4. 分页规范

```
?page=1&size=20&sort=created_at:desc
```

## 5. 限流策略

- 普通接口: 100次/分钟
- 敏感接口: 10次/分钟
