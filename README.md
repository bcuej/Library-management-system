# 图书管理系统

一个基于 Node.js + Express + MySQL + AngularJS 的图书管理系统，用于数据库课程大作业。

![登录界面截图](picture/login.png)
![后台管理界面截图](picture/admin.png)
![学生登录界面](picture/student.png)


## 📖 项目简介

本项目是一个完整的图书数据库应用系统，实现了图书管理、学生管理、借阅管理、预约管理、统计分析等核心功能。系统采用前后端分离架构，后端使用 Express 框架搭建 RESTful API，前端使用 AngularJS 实现单页应用，数据持久化采用 MySQL 数据库。

## 🎯 主要功能模块

### 👥 管理员功能

- **📊 仪表盘** - 系统概览、数据统计、快速访问
  
- **📚 图书类别管理** - 图书分类信息、类别添加与维护

- **📖 图书管理** - 图书信息管理、图书上下架、库存管理

- **👨‍🎓 学生管理** - 学生信息管理、学籍信息维护

- **📋 借阅记录管理** - 借阅记录查询、归还管理、逾期提醒

- **📅 预约管理** - 图书预约管理、预约通知处理

- **📢 公告管理** - 系统公告发布与管理

- **📈 统计分析** - 热门图书排行、学生借阅排行、月度借阅趋势、统计分析数据联动

- **⚙️ 系统管理** - 管理员账户管理、权限管理

### 👨‍🎓 学生功能

- **🔍 图书浏览** - 图书列表展示、图书详情查看、分类筛选、搜索功能

- **📖 借阅管理** - 图书借阅、归还操作、续借功能、我的借阅记录

- **⭐ 收藏管理** - 图书收藏与取消收藏

- **📅 预约管理** - 图书预约、预约状态查看

- **🔔 通知中心** - 系统通知查看、借阅提醒、预约通知

- **👤 个人信息** - 个人信息修改、密码修改

## 🛠️ 技术栈

- **后端框架**: Node.js + Express
- **前端框架**: AngularJS 1.3
- **数据库**: MySQL 5.7+ / MySQL 8.0+
- **UI框架**: Bootstrap 3.3.6
- **路由管理**: UI-Router
- **数据表格**: ng-grid 2.0
- **文件上传**: ng-file-upload
- **密码加密**: MD5
- **模板引擎**: EJS
- **构建工具**: Grunt

## 📋 环境要求

- **Node.js**: >= 0.10.0 (推荐 12.x 或更高版本)
- **MySQL**: 5.7+ 或 8.0+
- **npm**: 随 Node.js 安装

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd Books-Management-System-master
```

### 2. 安装依赖

```bash
npm install
cd app
npm install
```

### 3. 数据库配置

1. 创建 MySQL 数据库 `library_db`
2. 导入 `sql/library_db_init.sql` 或 `library_db.sql` 初始化数据库
3. 修改 `app/db/DBconfig.js` 中的数据库连接配置：

```javascript
module.exports = {
    host: 'localhost',
    user: 'your_username',
    password: 'your_password',
    database: 'library_db',
    port: 3306
};
```

### 4. 启动服务器

**开发模式**（推荐）：
```bash
cd app
grunt
```

**生产模式**：
```bash
cd app
node app.js
```

### 5. 访问系统

浏览器访问：`http://localhost:9000`

**默认账号**：
- 管理员：`admin` / `123456`（密码 MD5：`96e79218965eb72c92a549dd5a330112`）
- 学生：学号 `2021001` / 密码 `123456`

## 📁 项目结构

```
Books-Management-System-master/
├── app/                          # 应用主目录
│   ├── controller/              # 控制器层（MVC 的 C）
│   │   ├── AdminCtrl.js        # 管理员控制器
│   │   ├── StudentCtrl.js      # 学生控制器
│   │   └── UserCtrl.js         # 用户控制器
│   ├── dao/                    # 数据访问层（DAO）
│   │   ├── BookDao.js          # 图书数据访问
│   │   ├── BookTypeDao.js      # 图书类别数据访问
│   │   ├── StudentDao.js       # 学生数据访问
│   │   └── ...
│   ├── db/                     # 数据库配置
│   │   ├── connection.js       # 数据库连接池封装
│   │   └── DBconfig.js         # 数据库配置
│   ├── static/                 # 静态资源
│   │   ├── scripts/            # JavaScript 文件
│   │   │   ├── controllers/    # 前端控制器
│   │   │   ├── adminApp.js     # 管理员前端路由
│   │   │   └── app.js          # 主应用路由
│   │   └── styles/             # CSS 样式文件
│   ├── views/                  # 视图模板
│   │   ├── admin/              # 管理员视图
│   │   └── student/            # 学生视图
│   ├── lib/                    # 第三方库
│   ├── routes.js               # 后端路由配置
│   └── app.js                  # 服务器启动文件
├── sql/                        # SQL 脚本
│   ├── library_db_init.sql    # 数据库初始化脚本
│   └── ...
├── picture/                    # 项目截图
└── README.md                   # 项目说明文档
```

## 🔧 核心特性

- ✅ **MVC 架构设计** - 清晰的代码组织结构
- ✅ **数据库连接池** - 自封装 MySQL 连接池，提高性能
- ✅ **RESTful API** - 标准化接口设计
- ✅ **前后端分离** - 使用 Ajax 进行数据交互
- ✅ **单页应用（SPA）** - 流畅的用户体验
- ✅ **响应式设计** - 支持多种屏幕尺寸
- ✅ **数据验证** - 前后端双重验证
- ✅ **安全机制** - MD5 密码加密、Session 会话管理

## 📊 数据库设计

系统包含以下核心数据表：

- `t_admin` - 管理员表
- `t_student` - 学生表
- `t_book` - 图书表
- `t_type` - 图书类别表
- `t_book_student` - 借阅记录表
- `t_book_reservation` - 预约记录表
- `t_book_favorite` - 收藏记录表
- `t_announcement` - 公告表
- `t_notification` - 通知表
- `t_academy` - 学院表
- `t_class` - 班级表
- `t_system_config` - 系统配置表

详细 E-R 模型关系请参考 `ER_MODEL_SUMMARY.md`。

## 🐛 已知问题

- Express Session 模块需要使用 `expressSession` 而不是 `session`（参考原有 README 说明）

## 📝 开发说明

- 项目采用 Java 项目 MVC 思想组织后端代码
- 前端使用 AngularJS 1.3，支持双向数据绑定
- 使用 UI-Router 实现嵌套路由和视图分离
- 使用 Grunt 进行自动化构建和开发环境配置

## 🔗 视频链接

https://www.bilibili.com/video/BV13bkwB8Eby/

## 📄 许可证

本项目仅供学习和研究使用。

## 👨‍💻 作者

数据库课程大作业项目

---

⭐ 如果这个项目对你有帮助，欢迎 Star！
