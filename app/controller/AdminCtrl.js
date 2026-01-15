var config = require('./config.js'),
    BookTypeDao = require('../dao/BookTypeDao.js'),
    BookDao = require('../dao/BookDao.js'),
    UserDao = require("../dao/UserDao.js"),
    StudentDao = require('../dao/StudentDao.js'),
    ReservationDao = require('../dao/ReservationDao.js'),
    AnnouncementDao = require('../dao/AnnouncementDao.js'),
    NotificationDao = require('../dao/NotificationDao.js'),
    connection = require('../db/connection'),
    queryWithArgs = connection.queryWithArgs,
    query = connection.query,
    md5 = require('md5');


exports.addType = function(req, res) {
    //封装obj
    var obj = {
        typeName: req.body.typeName
    };
    console.log("需要添加到数据库的类别名为：" + req.body.typeName);
    
    // 参数验证
    if (!obj.typeName || obj.typeName.trim() === '') {
        res.status(400).json({
            success: false,
            message: '类别名称不能为空'
        });
        return;
    }

    // 调用DAO层接口
    BookTypeDao.insert(obj, function(result) {
        if (result === "success") {
            console.log("✅ 添加书籍类别成功 - 类别名:", obj.typeName);
            //返回给客户端200成功插入反馈
            res.status(200).json({
                success: '添加书籍类别成功！类别名：' + obj.typeName
            });
        } else {
            console.error("❌ 添加书籍类别失败:", result);
            var errorMessage = '添加书籍类别失败';
            if (result && result.sqlMessage) {
                errorMessage = '添加书籍类别失败: ' + result.sqlMessage;
            } else if (result && result.message) {
                errorMessage = '添加书籍类别失败: ' + result.message;
            }
            res.status(500).json({
                success: false,
                message: errorMessage
            });
        }
    });
};

//查看全部类别
exports.seeAllType = function(req, res) {
    BookTypeDao.selectAll(function(rows) {
        res.status(200).json(rows);
    });
};

//修改类别
exports.updateType = function(req, res) {
    var obj = req.body;
    var typeId = req.params.id;
    
    console.log('=== updateType 请求 ===');
    console.log('URL参数 id:', typeId);
    console.log('请求体:', obj);
    
    // 参数验证
    if (!obj || !obj.typeName || obj.typeName.trim() === '') {
        return res.status(400).json({
            success: false,
            message: '类别名称不能为空'
        });
    }
    
    if (!obj.id && !typeId) {
        return res.status(400).json({
            success: false,
            message: '缺少类别ID'
        });
    }
    
    // 确保使用正确的ID
    if (!obj.id) {
        obj.id = typeId;
    }
    
    BookTypeDao.modify(obj, function(err, result) {
        if (err) {
            console.error('修改类别失败:', err);
            return res.status(500).json({
                success: false,
                message: '修改类别失败: ' + (err.message || '数据库错误')
            });
        }
        console.log("修改书籍类别成功，类别ID:", obj.id);
        res.status(200).json({
            success: '修改书籍类别"' + obj.typeName + '"成功'
        });
    });
};

//删除类别
exports.deleteType = function(req, res) {
    //接受url传递的删除类别的id值
    var id = req.params.id;
    
    console.log('=== deleteType 请求 ===');
    console.log('类别ID:', id);
    
    if (!id) {
        return res.status(400).json({
            success: false,
            message: '缺少类别ID'
        });
    }
    
    BookTypeDao.deleteOne(id, function(err, result) {
        if (err) {
            console.error('删除类别失败:', err);
            // 检查是否是外键约束错误
            if (err.code === 'ER_ROW_IS_REFERENCED_2' || 
                err.message && (err.message.indexOf('foreign key') !== -1 || err.message.indexOf('外键') !== -1)) {
                return res.status(400).json({
                    success: false,
                    message: '无法删除该类别：该类别下还有书籍，请先删除相关书籍后再试'
                });
            }
            return res.status(500).json({
                success: false,
                message: '删除类别失败: ' + (err.message || '数据库错误')
            });
        }
        console.log("删除书籍类别成功，类别ID:", id);
        res.status(200).json({
            success: '删除书籍类别成功'
        });
    });
};

//添加书籍
exports.addBook = function(req, res) {
    console.log('========== POST /addBook - 收到请求 ==========');
    console.log('请求体:', req.body);
    
    // 日期格式验证和转换函数
    function validateAndFormatDate(dateStr) {
        if (!dateStr || (typeof dateStr === 'string' && dateStr.trim() === '')) {
            return null; // 如果日期为空，返回 null，DAO 层会使用默认值
        }
        
        // 如果已经是 YYYY-MM-DD 格式，直接返回
        if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
            return dateStr;
        }
        
        // 尝试解析各种日期格式
        var date = new Date(dateStr);
        
        // 检查日期是否有效
        if (isNaN(date.getTime())) {
            console.warn('日期解析失败:', dateStr);
            return null; // 无效日期
        }
        
        // 转换为 YYYY-MM-DD 格式
        var year = date.getFullYear();
        var month = String(date.getMonth() + 1).padStart(2, '0');
        var day = String(date.getDate()).padStart(2, '0');
        var formattedDate = year + '-' + month + '-' + day;
        
        // 验证日期格式（YYYY-MM-DD）
        var dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(formattedDate)) {
            console.warn('日期格式转换失败:', dateStr, '->', formattedDate);
            return null;
        }
        
        return formattedDate;
    }
    
    // 格式化出版日期
    var formattedPubDate = validateAndFormatDate(req.body.pubDate);
    
    //封装obj
    var obj = {
        bookName: req.body.bookName,
        writer: req.body.writer,
        typeId: req.body.typeId, //连接类别的外键
        price: req.body.price,
        pubCompany: req.body.pubCompany,
        pubDate: formattedPubDate, // 使用格式化后的日期
        sum: req.body.sum,
        currentNum: req.body.currentNum || req.body.sum, // 如果没有指定当前数量，默认等于总数量
        buyDate: new Date().toISOString().split('T')[0], // 使用当前日期作为购买日期
        brief: req.body.brief || '',
        imageName: req.body.imageName || ''
    };
    
    console.log("添加书籍 - 处理后的数据:", obj);
    console.log("原始出版日期:", req.body.pubDate, "-> 格式化后:", formattedPubDate);
    
    // 参数验证
    if (!obj.bookName) {
        res.status(400).json({
            success: false,
            message: '书名不能为空'
        });
        return;
    }
    
    if (!obj.typeId) {
        res.status(400).json({
            success: false,
            message: '请选择图书类别'
        });
        return;
    }
    
    // 如果提供了出版日期但格式转换失败，给出提示
    if (req.body.pubDate && typeof req.body.pubDate === 'string' && req.body.pubDate.trim() !== '' && !formattedPubDate) {
        res.status(400).json({
            success: false,
            message: '出版日期格式不正确，请使用 YYYY-MM-DD 格式（例如：2024-01-15）'
        });
        return;
    }
    
    // 调用DAO层接口
    BookDao.insert(obj, function(result) {
        if (result === "success") {
            console.log("✅ 添加书籍成功 - 书名:", obj.bookName);
            //返回给客户端200成功插入反馈，确保 success 字段存在
        res.status(200).json({
                success: '添加书籍成功！书名：' + obj.bookName
            });
        } else {
            console.error("❌ 添加书籍失败:", result);
            // 如果是 MySQL 错误，提取错误信息
            var errorMessage = '添加书籍失败';
            if (result && result.sqlMessage) {
                errorMessage = '添加书籍失败: ' + result.sqlMessage;
            } else if (result && result.message) {
                errorMessage = '添加书籍失败: ' + result.message;
            }
            res.status(500).json({
                success: false,
                message: errorMessage
        });
        }
    });
};

//查看全部书籍（管理员端显示所有书籍，包括已下架的）
exports.seeAllBook = function(req, res) {
    // 管理员端显示所有书籍，包括已下架的
    BookDao.selectAll(true, function(rows) {
        res.status(200).json(rows);
    });
};

//修改书籍
exports.updateBook = function(req, res) {
    console.log('========== PUT /seeAllBook/:id - 收到请求 ==========');
    console.log('URL参数 (id):', req.params.id);
    console.log('请求体:', req.body);
    
    var bookId = req.params.id;
    if (!bookId) {
        res.status(400).json({
            success: false,
            message: '缺少书籍编号'
        });
        return;
    }
    
    // 日期格式验证和转换函数
    function validateAndFormatDate(dateStr) {
        if (!dateStr || (typeof dateStr === 'string' && dateStr.trim() === '')) {
            return null;
        }
        
        // 如果已经是 YYYY-MM-DD 格式，直接返回
        if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
            return dateStr;
        }
        
        // 尝试解析各种日期格式
        var date = new Date(dateStr);
        
        // 检查日期是否有效
        if (isNaN(date.getTime())) {
            console.warn('日期解析失败:', dateStr);
            return null;
        }
        
        // 转换为 YYYY-MM-DD 格式
        var year = date.getFullYear();
        var month = String(date.getMonth() + 1).padStart(2, '0');
        var day = String(date.getDate()).padStart(2, '0');
        var formattedDate = year + '-' + month + '-' + day;
        
        // 验证日期格式
        var dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(formattedDate)) {
            console.warn('日期格式转换失败:', dateStr, '->', formattedDate);
            return null;
        }
        
        return formattedDate;
    }
    
    // 准备更新数据
    var obj = {
        id: bookId,
        bookName: req.body.bookName,
        writer: req.body.writer || '',
        typeId: req.body.typeId,
        typeName: req.body.typeName || '',
        price: req.body.price || 0,
        pubCompany: req.body.pubCompany || '',
        pubDate: validateAndFormatDate(req.body.pubDate),
        sum: req.body.sum || 0,
        currentNum: req.body.currentNum || 0,
        brief: req.body.brief || '',
        imageName: req.body.imageName || ''
    };
    
    console.log('处理后的更新数据:', obj);
    console.log('原始出版日期:', req.body.pubDate, '-> 格式化后:', obj.pubDate);
    
    // 参数验证
    if (!obj.bookName) {
        res.status(400).json({
            success: false,
            message: '书名不能为空'
        });
        return;
    }
    
    // 如果提供了出版日期但格式转换失败，给出提示
    if (req.body.pubDate && typeof req.body.pubDate === 'string' && req.body.pubDate.trim() !== '' && !obj.pubDate) {
        res.status(400).json({
            success: false,
            message: '出版日期格式不正确，请使用 YYYY-MM-DD 格式（例如：2024-01-15）。收到: ' + req.body.pubDate
        });
        return;
    }
    
    BookDao.modify(obj, function(result) {
        if (result === "success") {
            console.log("✅ 修改书籍成功 - 编号:", bookId, "书名:", obj.bookName);
        res.status(200).json({
                success: '修改书籍成功！书名：' + obj.bookName
        });
        } else {
            console.error("❌ 修改书籍失败:", result);
            var errorMessage = '修改书籍失败';
            if (result && result.sqlMessage) {
                errorMessage = '修改书籍失败: ' + result.sqlMessage;
            } else if (result && result.message) {
                errorMessage = '修改书籍失败: ' + result.message;
            }
            res.status(500).json({
                success: false,
                message: errorMessage
            });
        }
    });
};

//删除书籍
// 下架书籍
exports.deleteBook = function(req, res) {
    console.log('========== DELETE /seeAllBook/:id - 收到下架请求 ==========');
    var id = req.params.id;
    console.log('准备下架书籍编号:', id);
    
    if (!id) {
        res.status(400).json({
            success: false,
            message: '缺少书籍编号'
        });
        return;
    }
    
    BookDao.deleteOne(id, function(result) {
        if (result === "success") {
            console.log("✅ 下架书籍成功 - 编号:", id);
        res.status(200).json({
                success: '下架书籍成功'
            });
        } else {
            console.error("❌ 删除书籍失败:", result);
            console.error("错误对象详情 - code:", result && result.code, ", errno:", result && result.errno);
            console.error("错误消息 - sqlMessage:", result && result.sqlMessage, ", message:", result && result.message);
            
            var errorMessage = '删除书籍失败';
            
            // 检测外键约束错误
            // MySQL 外键约束错误的错误代码可能是 'ER_ROW_IS_REFERENCED_2' 或数字 1451
            var isForeignKeyError = false;
            
            // 检查错误代码
            if (result && (result.code === 'ER_ROW_IS_REFERENCED_2' || result.errno === 1451 || result.code === 1451)) {
                isForeignKeyError = true;
            }
            
            // 检查错误消息（不区分大小写）
            var errorMsgText = '';
            if (result && result.sqlMessage) {
                errorMsgText = result.sqlMessage.toLowerCase();
            } else if (result && result.message) {
                errorMsgText = result.message.toLowerCase();
            }
            
            if (errorMsgText && (
                errorMsgText.indexOf('foreign key constraint') !== -1 || 
                errorMsgText.indexOf('cannot delete or update a parent row') !== -1 ||
                errorMsgText.indexOf('t_book_student') !== -1 ||
                errorMsgText.indexOf('fk_borrow_book') !== -1 ||
                errorMsgText.indexOf('外键') !== -1
            )) {
                isForeignKeyError = true;
            }
            
            if (isForeignKeyError) {
                errorMessage = '该书籍存在借阅记录，无法删除。请先处理相关借阅记录后再试。';
            } else if (result && result.message) {
                // 如果是普通错误消息，但不包含技术细节，直接使用
                // 但如果包含 SQL 错误信息，则隐藏技术细节
                if (result.message.indexOf('Cannot delete') !== -1 || 
                    result.message.indexOf('foreign key') !== -1 ||
                    result.message.indexOf('FOREIGN KEY') !== -1) {
                    errorMessage = '该书籍存在借阅记录，无法删除。请先处理相关借阅记录后再试。';
                } else {
                    errorMessage = result.message;
                }
            } else if (result && result.sqlMessage) {
                // SQL 错误消息，隐藏技术细节
                errorMessage = '删除书籍失败，请稍后重试。';
            }
            
            res.status(500).json({
                success: false,
                message: errorMessage
            });
        }
    });
};

// 上架书籍
exports.shelfBook = function(req, res) {
    console.log('========== shelfBook 函数被调用 ==========');
    console.log('请求方法:', req.method);
    console.log('请求路径:', req.path);
    console.log('请求URL:', req.url);
    console.log('路由参数:', req.params);
    var id = req.params.id;
    console.log('准备上架书籍编号:', id);
    
    if (!id) {
        res.status(400).json({
            success: false,
            message: '缺少书籍编号'
        });
        return;
    }
    
    BookDao.shelfOne(id, function(result) {
        if (result === "success") {
            console.log("✅ 上架书籍成功 - 编号:", id);
            res.status(200).json({
                success: '上架书籍成功'
            });
        } else {
            console.error("❌ 上架书籍失败:", result);
            var errorMessage = '上架书籍失败';
            if (result && result.message) {
                errorMessage = '上架书籍失败: ' + result.message;
            }
            res.status(500).json({
                success: false,
                message: errorMessage
            });
        }
    });
};

//添加管理员
exports.addAdmin = function(req, res) {
    console.log('========== POST /addAdmin - 收到请求 ==========');
    console.log('请求体:', req.body);
    
    // 验证必需参数
    if (!req.body.username || !req.body.password) {
        console.error('参数不完整:', req.body);
        res.status(400).json({
            success: false,
            message: '用户名和密码不能为空'
        });
        return;
    }
    
    //封装obj
    var obj = {
        username: req.body.username,
        password: req.body.password
    };
    
    console.log('准备插入管理员:', obj);
    
    // 调用DAO层接口
    UserDao.insert(obj, function(msg, err) {
        if (err) {
            console.error('添加管理员失败:', err);
            if (err.errno == 1062) {
                res.status(403).json({
                    success: '该管理员账号已存在'
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: '添加管理员失败: ' + (err.message || '未知错误')
                });
            }
            return;
        }
        console.log("✅ 添加管理员成功 - 用户名:", obj.username);
        //返回给客户端200成功插入反馈，确保 success 字段存在
        res.status(200).json({
            success: '添加管理员成功！管理员账号：' + obj.username
        });
    });
};

//管理账号（修改密码）
exports.manageAccount = function(req, res) {
    console.log('=== manageAccount 请求 ===');
    console.log('请求体:', {
        username: req.body.username,
        pswOld: '***',
        password: '***'
    });
    
    var username = req.body.username;
    var pswOld = req.body.pswOld;
    var password = req.body.password;
    
    // 参数验证
    if (!username || !pswOld || !password) {
        return res.status(400).json({
            success: false,
            message: '参数不完整：账号、旧密码和新密码都不能为空'
        });
    }
    
    // 验证新密码长度
    if (password.length < 6) {
        return res.status(400).json({
            success: false,
            message: '新密码长度至少为6位'
        });
    }
    
    // 验证新密码不能和旧密码相同
    if (password === pswOld) {
        return res.status(400).json({
            success: false,
            message: '新密码不能和旧密码相同'
        });
    }
    
    var oldPasswordMd5 = md5(pswOld);
    var newPasswordMd5 = md5(password);
    
    // 查找管理员并验证旧密码
    UserDao.selectAll(function(rows) {
        if (!rows || rows.length === 0) {
            return res.status(500).json({
                success: false,
                message: '系统错误：无法获取管理员列表'
            });
        }
        
        //缓存变量，提高查找效率
        var i, len;
        var foundAdmin = null;
        
        //获得后台的用户列表数据
        for (i = 0, len = rows.length; i < len; i++) {
            console.log("检查管理员 - 数据库账号:", rows[i].Admin_name, "输入账号:", username);
            console.log("检查密码 - 数据库密码:", rows[i].Admin_password, "输入旧密码MD5:", oldPasswordMd5);

            if (rows[i].Admin_name === username && rows[i].Admin_password === oldPasswordMd5) {
                foundAdmin = rows[i];
                console.log("找到了匹配的管理员:", foundAdmin);
                break;
            }
        }

        if (foundAdmin) {
            //找到了用户，验证旧密码正确
            console.log("开始修改密码，管理员ID:", foundAdmin.Admin_id);
            
            var updateObj = {
                id: foundAdmin.Admin_id,
                username: username,
                password: newPasswordMd5
            };
            
            //修改密码
            UserDao.modify(updateObj, function(err, result) {
                if (err) {
                    console.error("修改密码失败:", err);
                    return res.status(500).json({
                        success: false,
                        message: '修改密码失败: ' + (err.message || '数据库错误')
                    });
                }
                
                console.log("修改密码成功，管理员ID:", foundAdmin.Admin_id);
                res.status(200).json({
                    success: '修改密码成功'
                });
            });

        } else {
            console.log("未找到匹配的管理员或密码错误");
            res.status(403).json({
                success: false,
                message: '账号或旧密码错误'
            });
        }
    });
};

//查看所有借阅记录
exports.seeAllBorrow = function(req, res) {
    // 查询所有借阅记录，关联学生和图书信息
    // 注意：使用 LEFT JOIN，即使书籍已下架或不存在也能显示借阅记录
    // 使用 COALESCE 处理书籍不存在的情况（NULL 值）
    var sql = "SELECT bs.*, " +
              "s.Student_name, s.Sex, s.Telephone, s.Email, " +
              "a.Academy_name, c.Class_name, " +
              "COALESCE(b.Book_name, '[书籍已删除]') as Book_name, " +
              "COALESCE(b.Writer, '[未知作者]') as Writer, " +
              "COALESCE(b.Pub_company, '') as Pub_company, " +
              "COALESCE(b.Price, 0.00) as Price " +
              "FROM t_book_student bs " +
              "LEFT JOIN t_student s ON bs.Student_num = s.Student_num " +
              "LEFT JOIN t_academy a ON s.Academy_id = a.Academy_id " +
              "LEFT JOIN t_class c ON s.Class_id = c.Class_id " +
              "LEFT JOIN t_book b ON bs.Book_num = b.Book_num " +
              "ORDER BY bs.borrow_date DESC";
    
    try {
        query(sql, function(err, rows) {
            if (err) {
                console.error("获取借阅记录失败:", err);
                console.error("SQL错误详情:", err.sqlMessage || err.message);
                console.error("SQL错误代码:", err.code);
                res.status(500).json({
                    success: false,
                    message: '获取借阅记录失败: ' + (err.sqlMessage || err.message || '未知错误')
                });
                return;
            }
            console.log("获取借阅记录成功，共" + (rows ? rows.length : 0) + "条");
            res.status(200).json(rows || []);
        });
    } catch (er) {
        console.error("获取借阅记录异常:", er);
        res.status(500).json({
            success: false,
            message: '服务器错误: ' + (er.message || '未知错误')
        });
    }
};

// ============================================
// 学生管理功能
// ============================================

/**
 * 获取学生列表（支持分页和搜索）
 */
exports.getStudents = function(req, res) {
    var params = {
        page: parseInt(req.query.page) || 1,
        pageSize: parseInt(req.query.pageSize) || 10,
        search: req.query.search || ''
    };
    
    console.log("获取学生列表:", params);
    
    StudentDao.selectAll(params, function(err, result) {
        if (err) {
            console.error("获取学生列表失败:", err);
            console.error("错误详情:", err.sqlMessage || err.message);
            console.error("错误代码:", err.code);
            res.status(500).json({
                success: false,
                message: '获取学生列表失败: ' + (err.sqlMessage || err.message || '未知错误')
            });
            return;
        }
        
        console.log("获取学生列表成功，返回", result ? (result.list ? result.list.length : 0) : 0, "条记录");
        res.status(200).json(result);
    });
};

/**
 * 添加学生
 */
exports.addStudent = function(req, res) {
    var student = {
        studentNum: req.body.studentNum,
        studentName: req.body.studentName,
        password: req.body.password || '123456', // 默认密码
        academyId: req.body.academyId,
        classId: req.body.classId,
        sex: req.body.sex,
        telephone: req.body.telephone,
        email: req.body.email
    };
    
    console.log("添加学生:", student);
    
    if (!student.studentNum || !student.studentName || !student.academyId || !student.classId) {
        res.status(400).json({
            success: false,
            message: '参数不完整'
        });
        return;
    }
    
    StudentDao.insert(student, function(err, result) {
        if (err) {
            console.error("添加学生失败:", err);
            console.error("错误代码:", err.code);
            console.error("错误消息:", err.sqlMessage || err.message);
            
            var errorMessage = '添加学生失败';
            
            // 检测外键约束错误
            if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.errno === 1452) {
                // 检查是哪个外键约束失败
                var sqlMsg = (err.sqlMessage || '').toLowerCase();
                if (sqlMsg.indexOf('fk_student_academy') !== -1 || sqlMsg.indexOf('academy_id') !== -1) {
                    errorMessage = '添加学生失败：选择的学院不存在，请先添加该学院';
                } else if (sqlMsg.indexOf('fk_student_class') !== -1 || sqlMsg.indexOf('class_id') !== -1) {
                    errorMessage = '添加学生失败：选择的班级不存在，请先添加该班级';
                } else {
                    errorMessage = '添加学生失败：学院或班级信息不正确，请检查数据';
                }
            } else if (err.code === 'ER_DUP_ENTRY') {
                errorMessage = '学号已存在';
            }
            
            if (err.code === 'ER_DUP_ENTRY') {
                res.status(400).json({
                    success: false,
                    message: errorMessage
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: errorMessage
                });
            }
            return;
        }
        
        res.status(200).json({
            success: true,
            message: '添加学生成功'
        });
    });
};

/**
 * 更新学生信息
 */
exports.updateStudent = function(req, res) {
    // 从URL参数获取学号
    var studentNum = req.params.id;
    
    console.log("========== 更新学生信息 ==========");
    console.log("请求方法:", req.method);
    console.log("请求URL:", req.originalUrl);
    console.log("URL参数 (req.params):", req.params);
    console.log("请求体 (req.body):", req.body);
    console.log("Content-Type:", req.headers['content-type']);
    
    var student = {
        studentNum: studentNum || req.body.studentNum,
        studentName: req.body.studentName,
        academyId: req.body.academyId,
        classId: req.body.classId,
        sex: req.body.sex,
        telephone: req.body.telephone,
        email: req.body.email
    };
    
    console.log("解析后的学生数据:", student);
    
    if (!student.studentNum) {
        res.status(400).json({
            success: false,
            message: '学号不能为空'
        });
        return;
    }
    
    if (!student.studentName) {
        res.status(400).json({
            success: false,
            message: '姓名不能为空'
        });
        return;
    }
    
    if (!student.academyId || !student.classId) {
        res.status(400).json({
            success: false,
            message: '学院和班级不能为空'
        });
        return;
    }
    
    StudentDao.updateByAdmin(student, function(err, result) {
        if (err) {
            console.error("更新学生信息失败:", err);
            res.status(500).json({
                success: false,
                message: '更新学生信息失败: ' + err.message
            });
            return;
        }
        
        if (result.affectedRows === 0) {
            res.status(404).json({
                success: false,
                message: '学生不存在'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            message: '更新学生信息成功'
        });
    });
};

/**
 * 删除学生
 */
exports.deleteStudent = function(req, res) {
    var studentNum = req.params.id;
    
    console.log("========== 删除学生 ==========");
    console.log("请求方法:", req.method);
    console.log("请求URL:", req.originalUrl);
    console.log("URL参数 (req.params):", req.params);
    console.log("学号:", studentNum);
    
    if (!studentNum) {
        res.status(400).json({
            success: false,
            message: '学号不能为空'
        });
        return;
    }
    
    // 检查学生是否还有未归还的图书
    var connection = require('../db/connection');
    var queryWithArgs = connection.queryWithArgs;
    
    var checkSql = "SELECT COUNT(*) as count FROM t_book_student WHERE Student_num = ? AND Status = '借阅中'";
    queryWithArgs(checkSql, [studentNum], function(err, rows) {
        if (err) {
            console.error("检查借阅记录失败:", err);
            res.status(500).json({
                success: false,
                message: '检查借阅记录失败'
            });
            return;
        }
        
        if (rows[0].count > 0) {
            res.status(400).json({
                success: false,
                message: '该学生还有未归还的图书，无法删除'
            });
            return;
        }
        
        // 执行删除
    StudentDao.deleteOne(studentNum, function(err, result) {
        if (err) {
            console.error("删除学生失败:", err);
                
                // 如果是外键约束错误
                if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === '23000') {
                    res.status(400).json({
                        success: false,
                        message: '该学生存在关联数据，无法删除（请先删除相关借阅记录、预约记录、收藏记录等）'
                    });
                } else {
            res.status(500).json({
                success: false,
                        message: '删除学生失败: ' + err.message
                    });
                }
                return;
            }
            
            if (result.affectedRows === 0) {
                res.status(404).json({
                    success: false,
                    message: '学生不存在'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            message: '删除学生成功'
            });
        });
    });
};

/**
 * 获取学生借阅统计
 */
exports.getStudentBorrowStatistics = function(req, res) {
    var studentNum = req.params.id;
    
    console.log("获取学生借阅统计 - 学号:" + studentNum);
    
    if (!studentNum) {
        res.status(400).json({
            success: false,
            message: '学号不能为空'
        });
        return;
    }
    
    StudentDao.getBorrowStatistics(studentNum, function(err, statistics) {
        if (err) {
            console.error("获取学生借阅统计失败:", err);
            res.status(500).json({
                success: false,
                message: '获取统计失败'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: statistics
        });
    });
};

// ============================================
// 预约管理功能
// ============================================

/**
 * 获取所有预约记录（自动处理可借的预约）
 */
exports.getAllReservations = function(req, res) {
    console.log("获取所有预约记录");
    
    ReservationDao.selectAll(function(err, reservations) {
        if (err) {
            console.error("获取预约记录失败:", err);
            res.status(500).json({
                success: false,
                message: '获取预约记录失败'
            });
            return;
        }
        
        var reservationsList = reservations || [];
        var processedCount = 0;
        var totalReservations = reservationsList.length;
        
        // 如果没有预约记录，直接返回
        if (totalReservations === 0) {
            res.status(200).json({
                success: true,
                data: []
            });
            return;
        }
        
        // 检查每个预约，如果图书有库存（>=1），自动处理预约
        reservationsList.forEach(function(reservation) {
            // 只处理状态为"等待中"的预约
            if (reservation.Status !== '等待中') {
                processedCount++;
                if (processedCount === totalReservations) {
                    res.status(200).json({
                        success: true,
                        data: reservationsList
                    });
                }
                return;
            }
            
            // 检查图书库存
            var checkBookSql = "SELECT Current_num FROM t_book WHERE Book_num = ?";
            queryWithArgs(checkBookSql, [reservation.Book_num], function(err2, bookRows) {
                if (err2) {
                    console.error("检查图书库存失败:", err2);
                    processedCount++;
                    if (processedCount === totalReservations) {
                        res.status(200).json({
                            success: true,
                            data: reservationsList
                        });
                    }
                    return;
                }
                
                var book = bookRows && bookRows[0] ? bookRows[0] : null;
                
                // 如果图书有库存（>=1），自动处理预约
                if (book && book.Current_num >= 1) {
                    // 检查学生是否已借阅该图书
                    var checkBorrowSql = "SELECT * FROM t_book_student WHERE Book_num = ? AND Student_num = ? AND Status = '借阅中'";
                    queryWithArgs(checkBorrowSql, [reservation.Book_num, reservation.Student_num], function(err3, existingRecords) {
                        if (err3) {
                            console.error("检查借阅记录失败:", err3);
                            processedCount++;
                            if (processedCount === totalReservations) {
                                res.status(200).json({
                                    success: true,
                                    data: reservationsList
                                });
                            }
                            return;
                        }
                        
                        // 如果学生已经借阅了该图书，跳过
                        if (existingRecords && existingRecords.length > 0) {
                            // 更新预约状态为已取消
                            var cancelSql = "UPDATE t_book_reservation SET Status = '已取消' WHERE Reservation_id = ?";
                            queryWithArgs(cancelSql, [reservation.Reservation_id], function() {
                                reservation.Status = '已取消';
                                processedCount++;
                                if (processedCount === totalReservations) {
                                    res.status(200).json({
                                        success: true,
                                        data: reservationsList
                                    });
                                }
                            });
                            return;
                        }
                        
                        // 自动创建借阅记录
                        var borrowDate = new Date();
                        var returnDate = new Date();
                        returnDate.setDate(returnDate.getDate() + 30); // 借阅30天
                        
                        var borrowId = Date.now() + '_' + reservation.Student_num + '_' + reservation.Book_num;
                        var insertBorrowSql = "INSERT INTO t_book_student (Id, Book_num, Student_num, borrow_date, return_date, Money, Status) VALUES (?, ?, ?, ?, ?, 0.00, '借阅中')";
                        
                        queryWithArgs(insertBorrowSql, [borrowId, reservation.Book_num, reservation.Student_num, borrowDate, returnDate], function(err4, borrowResult) {
                            if (err4) {
                                console.error("自动借阅失败:", err4);
                                processedCount++;
                                if (processedCount === totalReservations) {
                                    res.status(200).json({
                                        success: true,
                                        data: reservationsList
                                    });
                                }
                                return;
                            }
                            
                            // 更新图书库存
                            var updateBookSql = "UPDATE t_book SET Current_num = Current_num - 1 WHERE Book_num = ?";
                            queryWithArgs(updateBookSql, [reservation.Book_num], function(err5) {
                                if (err5) {
                                    console.error("更新图书库存失败:", err5);
                                }
                                
                                // 更新学生已借数量
                                var updateStudentSql = "UPDATE t_student SET Lended_num = Lended_num + 1 WHERE Student_num = ?";
                                queryWithArgs(updateStudentSql, [reservation.Student_num], function(err6) {
                                    if (err6) {
                                        console.error("更新学生借阅数量失败:", err6);
                                    }
                                    
                                    // 更新预约状态为"已借阅"
                                    var updateReservationSql = "UPDATE t_book_reservation SET Status = '已借阅', Notify_date = NOW() WHERE Reservation_id = ?";
                                    queryWithArgs(updateReservationSql, [reservation.Reservation_id], function(err7) {
                                        if (err7) {
                                            console.error("更新预约状态失败:", err7);
                                        }
                                        
                                        // 发送通知
                                        var getBookNameSql = "SELECT Book_name FROM t_book WHERE Book_num = ?";
                                        queryWithArgs(getBookNameSql, [reservation.Book_num], function(err8, bookNameRows) {
                                            var bookName = bookNameRows && bookNameRows[0] ? bookNameRows[0].Book_name : '图书';
                                            
                                            NotificationDao.insert({
                                                studentNum: reservation.Student_num,
                                                title: '预约图书可借',
                                                content: '您预约的《' + bookName + '》现在可以借阅了，系统已自动为您办理借阅手续。',
                                                type: '预约到书'
                                            }, function() {});
                                            
                                            reservation.Status = '已借阅';
                                            // 重新查询更新后的库存
                                            queryWithArgs(checkBookSql, [reservation.Book_num], function(err9, updatedBookRows) {
                                                if (updatedBookRows && updatedBookRows[0]) {
                                                    reservation.Current_num = updatedBookRows[0].Current_num;
                                                }
                                                
                                                console.log("自动处理预约成功 - 预约ID:" + reservation.Reservation_id + ", 学号:" + reservation.Student_num);
                                                
                                                processedCount++;
                                                if (processedCount === totalReservations) {
                                                    res.status(200).json({
                                                        success: true,
                                                        data: reservationsList
                                                    });
                                                }
                                            });
                                        });
                                    });
                                });
                            });
                        });
                    });
                } else {
                    // 图书没有库存，保持等待状态
                    processedCount++;
                    if (processedCount === totalReservations) {
                        res.status(200).json({
                            success: true,
                            data: reservationsList
                        });
                    }
                }
            });
        });
    });
};

// ============================================
// 公告管理功能
// ============================================

/**
 * 获取所有公告
 */
exports.getAllAnnouncements = function(req, res) {
    console.log("获取所有公告");
    
    AnnouncementDao.selectAll(function(err, announcements) {
        if (err) {
            console.error("获取公告列表失败:", err);
            res.status(500).json({
                success: false,
                message: '获取公告列表失败'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: announcements || []
        });
    });
};

/**
 * 添加公告
 */
exports.addAnnouncement = function(req, res) {
    var adminId = req.session.Admin_id;
    
    if (!adminId) {
        res.status(401).json({
            success: false,
            message: '未登录'
        });
        return;
    }
    
    var announcement = {
        title: req.body.title,
        content: req.body.content,
        adminId: adminId
    };
    
    console.log("添加公告:", announcement);
    
    if (!announcement.title || !announcement.content) {
        res.status(400).json({
            success: false,
            message: '标题和内容不能为空'
        });
        return;
    }
    
    AnnouncementDao.insert(announcement, function(err, result) {
        if (err) {
            console.error("添加公告失败:", err);
            res.status(500).json({
                success: false,
                message: '添加公告失败'
            });
            return;
        }
        
        // 为所有学生创建系统公告通知
        var getAllStudentsSql = "SELECT Student_num FROM t_student";
        query(getAllStudentsSql, function(err2, students) {
            if (err2) {
                console.error("获取学生列表失败:", err2);
                // 即使通知创建失败，也返回成功（公告已发布）
                res.status(200).json({
                    success: true,
                    message: '添加公告成功（但通知发送失败）'
                });
                return;
            }
            
            // 为每个学生创建通知
            var notificationCount = 0;
            var totalStudents = students ? students.length : 0;
            
            if (totalStudents === 0) {
                res.status(200).json({
                    success: true,
                    message: '添加公告成功'
                });
                return;
            }
            
            students.forEach(function(student) {
                NotificationDao.insert({
                    studentNum: student.Student_num,
                    title: announcement.title,
                    content: announcement.content,
                    type: '系统公告'
                }, function(err3, notifResult) {
                    notificationCount++;
                    if (err3) {
                        console.error("为学生 " + student.Student_num + " 创建通知失败:", err3);
                    }
                    
                    // 所有通知都处理完成后返回
                    if (notificationCount === totalStudents) {
                        console.log("已为 " + notificationCount + " 名学生创建公告通知");
                        res.status(200).json({
                            success: true,
                            message: '添加公告成功，已通知所有学生'
                        });
                    }
                });
            });
        });
    });
};

/**
 * 更新公告
 */
exports.updateAnnouncement = function(req, res) {
    var announcement = {
        announcementId: req.body.announcementId,
        title: req.body.title,
        content: req.body.content
    };
    
    console.log("更新公告:", announcement);
    
    if (!announcement.announcementId || !announcement.title || !announcement.content) {
        res.status(400).json({
            success: false,
            message: '参数不完整'
        });
        return;
    }
    
    AnnouncementDao.update(announcement, function(err, result) {
        if (err) {
            console.error("更新公告失败:", err);
            res.status(500).json({
                success: false,
                message: '更新公告失败'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            message: '更新公告成功'
        });
    });
};

/**
 * 删除公告
 */
exports.deleteAnnouncement = function(req, res) {
    var announcementId = req.params.id;
    
    console.log("删除公告 - ID:" + announcementId);
    
    if (!announcementId) {
        res.status(400).json({
            success: false,
            message: '公告ID不能为空'
        });
        return;
    }
    
    AnnouncementDao.deleteOne(announcementId, function(err, result) {
        if (err) {
            console.error("删除公告失败:", err);
            res.status(500).json({
                success: false,
                message: '删除公告失败'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            message: '删除公告成功'
        });
    });
};

// ============================================
// 统计功能
// ============================================

/**
 * 获取热门图书排行
 */
exports.getPopularBooks = function(req, res) {
    var limit = parseInt(req.query.limit) || 10;
    
    var sql = "SELECT b.*, t.Sort_name, " +
              "COUNT(bs.Id) as borrow_count " +
              "FROM t_book b " +
              "LEFT JOIN t_type t ON b.Sort_id = t.Sort_id " +
              "LEFT JOIN t_book_student bs ON b.Book_num = bs.Book_num " +
              "GROUP BY b.Book_num " +
              "ORDER BY borrow_count DESC " +
              "LIMIT ?";
    
    queryWithArgs(sql, [limit], function(err, rows) {
        if (err) {
            console.error("获取热门图书失败:", err);
            res.status(500).json({
                success: false,
                message: '获取热门图书失败'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: rows || []
        });
    });
};

/**
 * 获取学生借阅排行
 */
exports.getStudentBorrowRank = function(req, res) {
    var limit = parseInt(req.query.limit) || 10;
    
    console.log("获取学生借阅排行，限制数量:", limit);
    
    // 使用子查询或明确的列名来避免 GROUP BY 兼容性问题
    var sql = "SELECT s.Student_num, s.Student_name, s.Sex, s.Telephone, s.Email, " +
              "s.Academy_id, s.Class_id, s.Lended_num, " +
              "a.Academy_name, c.Class_name, " +
              "COUNT(bs.Id) as borrow_count " +
              "FROM t_student s " +
              "LEFT JOIN t_academy a ON s.Academy_id = a.Academy_id " +
              "LEFT JOIN t_class c ON s.Class_id = c.Class_id " +
              "LEFT JOIN t_book_student bs ON s.Student_num = bs.Student_num " +
              "GROUP BY s.Student_num, s.Student_name, s.Sex, s.Telephone, s.Email, " +
              "s.Academy_id, s.Class_id, s.Lended_num, a.Academy_name, c.Class_name " +
              "ORDER BY borrow_count DESC " +
              "LIMIT ?";
    
    try {
        queryWithArgs(sql, [limit], function(err, rows) {
            if (err) {
                console.error("获取学生借阅排行失败:", err);
                console.error("SQL错误详情:", err.sqlMessage || err.message);
                console.error("SQL错误代码:", err.code);
                res.status(500).json({
                    success: false,
                    message: '获取学生借阅排行失败: ' + (err.sqlMessage || err.message || '未知错误')
                });
                return;
            }
            
            console.log("获取学生借阅排行成功，返回" + (rows ? rows.length : 0) + "条记录");
            res.status(200).json({
                success: true,
                data: rows || []
            });
        });
    } catch (er) {
        console.error("获取学生借阅排行异常:", er);
        res.status(500).json({
            success: false,
            message: '服务器错误: ' + (er.message || '未知错误')
        });
    }
};

/**
 * 获取月度借阅统计
 */
exports.getMonthlyBorrowStatistics = function(req, res) {
    var year = req.query.year || new Date().getFullYear();
    var month = req.query.month || (new Date().getMonth() + 1);
    
    var sql = "SELECT DATE(borrow_date) as date, COUNT(*) as count " +
              "FROM t_book_student " +
              "WHERE YEAR(borrow_date) = ? AND MONTH(borrow_date) = ? " +
              "GROUP BY DATE(borrow_date) " +
              "ORDER BY date ASC";
    
    queryWithArgs(sql, [year, month], function(err, rows) {
        if (err) {
            console.error("获取月度借阅统计失败:", err);
            res.status(500).json({
                success: false,
                message: '获取月度借阅统计失败'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: rows || []
        });
    });
};

/**
 * 获取仪表盘数据
 */
exports.getDashboard = function(req, res) {
    // 获取总图书数
    var bookCountSql = "SELECT COUNT(*) as total FROM t_book";
    query(bookCountSql, function(err1, bookRows) {
        if (err1) {
            console.error("获取图书总数失败:", err1);
        }
        
        // 获取总学生数
        var studentCountSql = "SELECT COUNT(*) as total FROM t_student";
        query(studentCountSql, function(err2, studentRows) {
            if (err2) {
                console.error("获取学生总数失败:", err2);
            }
            
            // 获取当前借阅数
            var currentBorrowSql = "SELECT COUNT(*) as total FROM t_book_student WHERE Status = '借阅中'";
            query(currentBorrowSql, function(err3, borrowRows) {
                if (err3) {
                    console.error("获取当前借阅数失败:", err3);
                }
                
                // 获取逾期数
                var overdueSql = "SELECT COUNT(*) as total FROM t_book_student WHERE Status = '逾期' OR (Status = '借阅中' AND return_date < CURDATE())";
                query(overdueSql, function(err4, overdueRows) {
                    if (err4) {
                        console.error("获取逾期数失败:", err4);
                    }
                    
                    // 获取今日新增借阅
                    var todayBorrowSql = "SELECT COUNT(*) as total FROM t_book_student WHERE DATE(borrow_date) = CURDATE()";
                    query(todayBorrowSql, function(err5, todayRows) {
                        if (err5) {
                            console.error("获取今日新增借阅失败:", err5);
                        }
                        
                        res.status(200).json({
                            success: true,
                            data: {
                                totalBooks: bookRows && bookRows[0] ? bookRows[0].total : 0,
                                totalStudents: studentRows && studentRows[0] ? studentRows[0].total : 0,
                                currentBorrow: borrowRows && borrowRows[0] ? borrowRows[0].total : 0,
                                overdue: overdueRows && overdueRows[0] ? overdueRows[0].total : 0,
                                todayBorrow: todayRows && todayRows[0] ? todayRows[0].total : 0
                            }
                        });
                    });
                });
            });
        });
    });
};
