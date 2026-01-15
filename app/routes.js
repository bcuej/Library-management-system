var UserCtrl = require('./controller/UserCtrl.js'),
    AdminCtrl = require('./controller/AdminCtrl.js'),
    StudentCtrl = require('./controller/StudentCtrl.js'),
    express = require('express');

module.exports = function(app) {

    //静态文件和一些库文件的路径映射，还有一些模板
    app.use('/static', express.static('./static'))
        .use('/lib', express.static('./lib'))
        .use('/tpl', express.static('./views'))
        .use('/images',express.static('./images'))
        ;

    app.get('/', function(req, res) {
        // 统一登录页面：直接显示统一登录页面
        console.log('用户访问系统登录页面');
        var options = {
            root: __dirname + '/views/',
            headers: {}
        };
        var fileName = 'unifiedLogin.html';
        res.sendFile(fileName, options, function(err) {
            if (err) {
                console.log(err);
                res.status(err.status).end();
            } else {
                console.log('Sent unified login page:', fileName);
            }
        });
    });

    //配置处理登陆的控制器
    app.post('/loginData', function(req, res) {
        console.log("接受到login页面的登陆信息");
        //调用login控制器传入req,res
        UserCtrl.login(req, res);
    });

    app.get('/login', function(req, res) {
        // 统一登录页面
        var options = {
            root: __dirname + '/views/',
            headers: {}
        };
        var fileName = 'unifiedLogin.html';
        res.sendFile(fileName, options, function(err) {
            if (err) {
                console.log(err);
                res.status(err.status).end();
            } else {
                console.log('Sent unified login page:', fileName);
            }
        });
    });

    app.get('/admin', function(req, res) {
        if (!req.session.Admin_id) {
            res.redirect('/login');
            return;
        }
        console.log("----------admin检测session:");
        console.log("sessionID" + req.session.Admin_id);
        console.log("sessionName" + req.session.Admin_name);

        // 直接返回管理员后台页面
        var options = {
            root: __dirname + '/views/',
            headers: {
                'id': req.session.Admin_id,
                'name': req.session.Admin_name
            }
        };
        var fileName = 'admin.html';
        res.sendFile(fileName, options, function(err) {
            if (err) {
                console.log(err);
                res.status(err.status).end();
            } else {
                console.log('Sent admin page:', fileName);
            }
        });
    });

    //管理员从后台登出系统
    app.get('/logout', function(req, res) {
        req.session.destroy(function() {
            console.log("用户登出系统");
            res.redirect('/login');
        });
    });

    // 获取当前管理员信息
    app.get('/api/admin/current', function(req, res) {
        if (!req.session.Admin_id) {
            res.status(401).json({ success: false, message: '未登录' });
            return;
        }
        res.json({
            success: true,
            data: {
                Admin_id: req.session.Admin_id,
                Admin_name: req.session.Admin_name
            }
        });
    });

    //添加新的类别
    app.post('/addType', function(req, res) {
        AdminCtrl.addType(req, res);
    });

    //获取全部类别数据
    app.get('/seeAllType', function(req, res) {
        AdminCtrl.seeAllType(req, res);
    });

    //接受类别数据的修改
    app.put('/seeAllType/:id', function(req, res) {
        AdminCtrl.updateType(req, res);
    });

    //删除类别
    app.delete('/seeAllType/:id', function(req, res) {
        AdminCtrl.deleteType(req, res);
    });

    //添加书籍
    app.post('/addBook', function(req, res) {
        AdminCtrl.addBook(req, res);
    });

    //获取全部类别数据
    app.get('/seeAllBook', function(req, res) {
        AdminCtrl.seeAllBook(req, res);
    });

    //上架书籍（必须放在 /seeAllBook/:id 之前，因为路由按顺序匹配）
    app.put('/seeAllBook/:id/shelf', function(req, res) {
        console.log('========== 路由匹配到: PUT /seeAllBook/:id/shelf ==========');
        console.log('请求参数 id:', req.params.id);
        AdminCtrl.shelfBook(req, res);
    });

    //接受类别数据的修改（必须放在 /seeAllBook/:id/shelf 之后）
    app.put('/seeAllBook/:id', function(req, res) {
        AdminCtrl.updateBook(req, res);
    });

    //下架书籍（删除操作实际是下架）
    app.delete('/seeAllBook/:id', function(req, res) {
        AdminCtrl.deleteBook(req, res);
    });

    //添加管理员
    app.post('/addAdmin', function(req, res) {
        AdminCtrl.addAdmin(req, res);
    });

    //添加管理员
    app.post('/manageAccount', function(req, res) {
        AdminCtrl.manageAccount(req, res);
    });

    //查看所有借阅记录
    app.get('/seeAllBorrow', function(req, res) {
        AdminCtrl.seeAllBorrow(req, res);
    });

    // ==================== 学生前台路由 ====================
    
    // 学生前台入口页面
    app.get('/student', function(req, res) {
        var options = {
            root: __dirname + '/views/',
            headers: {}
        };
        var fileName = 'studentIndex.html';
        res.sendFile(fileName, options, function(err) {
            if (err) {
                console.log(err);
                res.status(err.status).end();
            } else {
                console.log('Sent student frontend:', fileName);
            }
        });
    });
    
    // 学生前台所有路由都返回同一个页面（由 AngularJS 前端路由处理）
    app.get('/student/*', function(req, res) {
        var options = {
            root: __dirname + '/views/',
            headers: {}
        };
        var fileName = 'studentIndex.html';
        res.sendFile(fileName, options, function(err) {
            if (err) {
                console.log(err);
                res.status(err.status).end();
            }
        });
    });

    // ==================== 学生 API 接口 ====================
    
    // 学生登录
    app.post('/api/student/login', function(req, res) {
        StudentCtrl.login(req, res);
    });
    
    // 获取图书列表
    app.get('/api/student/books', function(req, res) {
        StudentCtrl.getBooks(req, res);
    });
    
    // 获取图书分类
    app.get('/api/student/types', function(req, res) {
        StudentCtrl.getTypes(req, res);
    });
    
    // 借阅图书
    app.post('/api/student/borrow', function(req, res) {
        StudentCtrl.borrow(req, res);
    });
    
    // 获取我的借阅记录
    app.get('/api/student/myBorrow', function(req, res) {
        StudentCtrl.getMyBorrow(req, res);
    });
    
    // 归还图书
    app.post('/api/student/return', function(req, res) {
        StudentCtrl.returnBook(req, res);
    });
    
    // 获取个人信息
    app.get('/api/student/profile', function(req, res) {
        StudentCtrl.getProfile(req, res);
    });
    
    // 更新个人信息
    app.put('/api/student/profile', function(req, res) {
        StudentCtrl.updateProfile(req, res);
    });
    
    // 修改密码
    app.put('/api/student/changePassword', function(req, res) {
        StudentCtrl.changePassword(req, res);
    });
    
    // 获取图书详情
    app.get('/api/student/book/:id', function(req, res) {
        StudentCtrl.getBookDetail(req, res);
    });
    
    // 高级搜索图书
    app.get('/api/student/search', function(req, res) {
        StudentCtrl.searchBooks(req, res);
    });
    
    // 续借图书
    app.post('/api/student/renew', function(req, res) {
        StudentCtrl.renew(req, res);
    });
    
    // 预约图书
    app.post('/api/student/reserve', function(req, res) {
        StudentCtrl.reserve(req, res);
    });
    
    // 获取我的预约
    app.get('/api/student/myReservations', function(req, res) {
        StudentCtrl.getMyReservations(req, res);
    });
    
    // 取消预约
    app.delete('/api/student/reservation/:id', function(req, res) {
        StudentCtrl.cancelReservation(req, res);
    });
    
    // 收藏图书
    app.post('/api/student/favorite', function(req, res) {
        StudentCtrl.addFavorite(req, res);
    });
    
    // 取消收藏
    app.delete('/api/student/favorite/:id', function(req, res) {
        StudentCtrl.removeFavorite(req, res);
    });
    
    // 获取我的收藏
    app.get('/api/student/favorites', function(req, res) {
        StudentCtrl.getMyFavorites(req, res);
    });
    
    // 检查是否已收藏
    app.get('/api/student/checkFavorite', function(req, res) {
        StudentCtrl.checkFavorite(req, res);
    });
    
    // 获取消息通知
    app.get('/api/student/notifications', function(req, res) {
        StudentCtrl.getNotifications(req, res);
    });
    
    // 标记通知为已读
    app.put('/api/student/notification/:id/read', function(req, res) {
        StudentCtrl.markNotificationRead(req, res);
    });
    
    // 获取未读消息数量
    app.get('/api/student/unreadCount', function(req, res) {
        StudentCtrl.getUnreadCount(req, res);
    });
    
    // 获取图书馆公告
    app.get('/api/student/announcements', function(req, res) {
        StudentCtrl.getAnnouncements(req, res);
    });

    // ==================== 管理员 API 接口 ====================
    
    // 学生管理
    app.get('/api/admin/students', function(req, res) {
        AdminCtrl.getStudents(req, res);
    });
    
    app.post('/api/admin/students', function(req, res) {
        AdminCtrl.addStudent(req, res);
    });
    
    // 获取学生借阅统计（必须在 :id 路由之前定义）
    app.get('/api/admin/students/:id/statistics', function(req, res) {
        AdminCtrl.getStudentBorrowStatistics(req, res);
    });
    
    app.put('/api/admin/students/:id', function(req, res) {
        console.log('PUT /api/admin/students/:id - 收到请求');
        console.log('req.params:', req.params);
        console.log('req.body:', req.body);
        AdminCtrl.updateStudent(req, res);
    });
    
    app.delete('/api/admin/students/:id', function(req, res) {
        console.log('========== DELETE /api/admin/students/:id - 收到请求 ==========');
        console.log('req.method:', req.method);
        console.log('req.originalUrl:', req.originalUrl);
        console.log('req.params:', req.params);
        console.log('req.params.id:', req.params.id);
        AdminCtrl.deleteStudent(req, res);
    });
    
    // 预约管理
    app.get('/api/admin/reservations', function(req, res) {
        AdminCtrl.getAllReservations(req, res);
    });
    
    // 公告管理
    app.get('/api/admin/announcements', function(req, res) {
        AdminCtrl.getAllAnnouncements(req, res);
    });
    
    app.post('/api/admin/announcements', function(req, res) {
        AdminCtrl.addAnnouncement(req, res);
    });
    
    app.put('/api/admin/announcements/:id', function(req, res) {
        AdminCtrl.updateAnnouncement(req, res);
    });
    
    app.delete('/api/admin/announcements/:id', function(req, res) {
        AdminCtrl.deleteAnnouncement(req, res);
    });
    
    // 统计功能
    app.get('/api/admin/statistics/popularBooks', function(req, res) {
        AdminCtrl.getPopularBooks(req, res);
    });
    
    app.get('/api/admin/statistics/studentRank', function(req, res) {
        AdminCtrl.getStudentBorrowRank(req, res);
    });
    
    app.get('/api/admin/statistics/monthlyBorrow', function(req, res) {
        AdminCtrl.getMonthlyBorrowStatistics(req, res);
    });
    
    // 仪表盘
    app.get('/api/admin/dashboard', function(req, res) {
        AdminCtrl.getDashboard(req, res);
    });
    
    // 图书封面上传（使用multer处理文件上传）
    // 注意：需要先安装 multer: npm install multer --save
    try {
        var multer = require('multer');
        var storage = multer.diskStorage({
            destination: function(req, file, cb) {
                cb(null, './images/books/');
            },
            filename: function(req, file, cb) {
                var ext = file.originalname.split('.').pop();
                var filename = 'book_' + Date.now() + '_' + Math.random().toString(36).substring(7) + '.' + ext;
                cb(null, filename);
            }
        });
        var upload = multer({ storage: storage });
        
        app.post('/api/admin/uploadBookImage', upload.single('image'), function(req, res) {
            if (!req.file) {
                res.status(400).json({
                    success: false,
                    message: '未上传文件'
                });
                return;
            }
            
            res.status(200).json({
                success: true,
                data: {
                    filename: req.file.filename,
                    path: '/images/books/' + req.file.filename
                }
            });
        });
    } catch (err) {
        console.warn('警告：multer 模块未安装，图片上传功能将不可用。请运行: npm install multer --save');
        // 提供一个简单的错误响应路由
        app.post('/api/admin/uploadBookImage', function(req, res) {
            res.status(500).json({
                success: false,
                message: '图片上传功能不可用，请先安装 multer 模块: npm install multer --save'
            });
        });
    }

}
