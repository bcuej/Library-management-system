/**
 * 学生控制器 (StudentCtrl)
 * 处理学生相关的业务逻辑
 */
var StudentDao = require('../dao/StudentDao.js');
var BookDao = require('../dao/BookDao.js');
var BookTypeDao = require('../dao/BookTypeDao.js');
var ReservationDao = require('../dao/ReservationDao.js');
var FavoriteDao = require('../dao/FavoriteDao.js');
var NotificationDao = require('../dao/NotificationDao.js');
var connection = require('../db/connection');
var queryWithArgs = connection.queryWithArgs;

/**
 * 学生登录
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.login = function(req, res) {
    var studentNum = req.body.studentNum;
    var password = req.body.password;
    
    console.log("接收到学生登录请求 - 学号:" + studentNum);
    
    if (!studentNum || !password) {
        res.status(400).json({
            success: false,
            message: '学号和密码不能为空'
        });
        return;
    }
    
    // 调用DAO层查询学生
    StudentDao.selectByStudentNumAndPassword(studentNum, password, function(err, student) {
        if (err) {
            console.error("学生登录查询失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        if (student) {
            // 登录成功
            console.log("学生登录成功:", student.Student_name);
            res.status(200).json({
                success: true,
                message: '登录成功',
                data: {
                    student: student
                }
            });
        } else {
            // 登录失败
            console.log("学生登录失败: 学号或密码错误");
            res.status(401).json({
                success: false,
                message: '学号或密码错误'
            });
        }
    });
};

/**
 * 获取图书列表（支持分页和高级搜索）
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.getBooks = function(req, res) {
    var params = {
        keyword: req.query.keyword,
        typeId: req.query.typeId,
        pubCompany: req.query.pubCompany,
        minPrice: req.query.minPrice,
        maxPrice: req.query.maxPrice,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
        page: parseInt(req.query.page) || 1,
        pageSize: parseInt(req.query.pageSize) || 10
    };
    
    console.log("获取图书列表:", params);
    
    // 如果有搜索条件，使用高级搜索；否则使用简单查询
    if (params.keyword || params.pubCompany || params.minPrice || params.maxPrice || params.startDate || params.endDate) {
        BookDao.search(params, function(err, result) {
            if (err) {
                console.error("搜索图书失败:", err);
                res.status(500).json({
                    success: false,
                    message: '服务器错误'
                });
                return;
            }
            
            res.status(200).json({
                success: true,
                data: result
            });
        });
    } else {
        // 简单查询（兼容旧接口）- 学生端只显示在库的书籍
        BookDao.selectAll(false, function(rows) {
            var books = rows || [];
            
            // 分类筛选
            if (params.typeId) {
                books = books.filter(function(book) {
                    return book.Sort_id == params.typeId;
                });
            }
            
            // 分页处理
            var page = params.page;
            var pageSize = params.pageSize;
            var total = books.length;
            var start = (page - 1) * pageSize;
            var end = start + pageSize;
            var pagedBooks = books.slice(start, end);
            
            res.status(200).json({
                success: true,
                data: {
                    list: pagedBooks,
                    total: total,
                    page: page,
                    pageSize: pageSize
                }
            });
        });
    }
};

/**
 * 获取图书分类列表
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.getTypes = function(req, res) {
    console.log("获取图书分类列表");
    
    BookTypeDao.selectAll(function(rows) {
        res.status(200).json({
            success: true,
            data: rows || []
        });
    });
};

/**
 * 借阅图书
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.borrow = function(req, res) {
    var bookNum = req.body.bookNum;
    var studentNum = req.body.studentNum;
    
    console.log("学生借阅图书 - 学号:" + studentNum + ", 图书编号:" + bookNum);
    
    if (!bookNum || !studentNum) {
        res.status(400).json({
            success: false,
            message: '参数不完整'
        });
        return;
    }
    
    // 检查图书是否存在且有库存
    BookDao.selectOne(bookNum, function(book) {
        // 检查是否是错误对象
        if (!book || (book instanceof Error)) {
            res.status(404).json({
                success: false,
                message: '图书不存在'
            });
            return;
        }
        
        if (book.Current_num <= 0) {
            res.status(400).json({
                success: false,
                message: '该图书暂无库存，无法借阅'
            });
            return;
        }
        
        // 检查学生是否已借阅该图书
        var checkSql = "SELECT * FROM t_book_student WHERE Book_num = ? AND Student_num = ? AND Status = '借阅中'";
        queryWithArgs(checkSql, [bookNum, studentNum], function(err, existingRecords) {
            if (err) {
                console.error("检查借阅记录失败:", err);
                res.status(500).json({
                    success: false,
                    message: '服务器错误'
                });
                return;
            }
            
            if (existingRecords && existingRecords.length > 0) {
                res.status(400).json({
                    success: false,
                    message: '您已经借阅了该图书，请先归还'
                });
                return;
            }
            
            // 创建借阅记录
            var borrowDate = new Date();
            var returnDate = new Date();
            returnDate.setDate(returnDate.getDate() + 30); // 借阅30天
            
            var borrowId = Date.now() + '_' + studentNum + '_' + bookNum;
            var insertSql = "INSERT INTO t_book_student (Id, Book_num, Student_num, borrow_date, return_date, Money, Status) VALUES (?, ?, ?, ?, ?, 0.00, '借阅中')";
            
            queryWithArgs(insertSql, [borrowId, bookNum, studentNum, borrowDate, returnDate], function(err, result) {
                if (err) {
                    console.error("插入借阅记录失败:", err);
                    res.status(500).json({
                        success: false,
                        message: '借阅失败'
                    });
                    return;
                }
                
                // 更新图书库存
                var updateSql = "UPDATE t_book SET Current_num = Current_num - 1 WHERE Book_num = ?";
                queryWithArgs(updateSql, [bookNum], function(err, updateResult) {
                    if (err) {
                        console.error("更新图书库存失败:", err);
                    }
                    
                    // 更新学生已借数量
                    var updateStudentSql = "UPDATE t_student SET Lended_num = Lended_num + 1 WHERE Student_num = ?";
                    queryWithArgs(updateStudentSql, [studentNum], function(err, studentUpdateResult) {
                        if (err) {
                            console.error("更新学生借阅数量失败:", err);
                        }
                        
                        console.log("借阅成功");
                        res.status(200).json({
                            success: true,
                            message: '借阅成功'
                        });
                    });
                });
            });
        });
    });
};

/**
 * 获取我的借阅记录
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.getMyBorrow = function(req, res) {
    var studentNum = req.query.studentNum;
    
    console.log("获取我的借阅记录 - 学号:" + studentNum);
    
    if (!studentNum) {
        res.status(400).json({
            success: false,
            message: '学号不能为空'
        });
        return;
    }
    
    StudentDao.selectBorrowRecords(studentNum, function(err, records) {
        if (err) {
            console.error("获取借阅记录失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: records || []
        });
    });
};

/**
 * 归还图书
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.returnBook = function(req, res) {
    var id = req.body.id;
    var bookNum = req.body.bookNum;
    var studentNum = req.body.studentNum;
    
    console.log("归还图书 - 借阅记录ID:" + id + ", 图书编号:" + bookNum);
    
    if (!id || !bookNum || !studentNum) {
        res.status(400).json({
            success: false,
            message: '参数不完整'
        });
        return;
    }
    
    // 格式化日期为 YYYY-MM-DD 格式
    var today = new Date();
    var returnDate = today.getFullYear() + '-' + 
                     String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                     String(today.getDate()).padStart(2, '0');
    
    console.log("格式化后的归还日期:", returnDate);
    
    // 更新借阅记录状态
    var updateSql = "UPDATE t_book_student SET Status = '已归还', actual_return_date = ? WHERE Id = ? AND Student_num = ?";
    
    queryWithArgs(updateSql, [returnDate, id, studentNum], function(err, result) {
        if (err) {
            console.error("更新借阅记录失败:", err);
            console.error("SQL错误详情:", err.sqlMessage || err.message);
            res.status(500).json({
                success: false,
                message: '归还失败：更新借阅记录时出错'
            });
            return;
        }
        
        if (result.affectedRows === 0) {
            console.warn("未找到匹配的借阅记录 - ID:", id, "学号:", studentNum);
            res.status(404).json({
                success: false,
                message: '借阅记录不存在或已归还'
            });
            return;
        }
        
        console.log("借阅记录更新成功，影响行数:", result.affectedRows);
        
        // 更新图书库存
        var updateBookSql = "UPDATE t_book SET Current_num = Current_num + 1 WHERE Book_num = ?";
        queryWithArgs(updateBookSql, [bookNum], function(err, bookUpdateResult) {
            if (err) {
                console.error("更新图书库存失败:", err);
                console.error("SQL错误详情:", err.sqlMessage || err.message);
                // 图书库存更新失败，但借阅记录已更新，需要回滚或记录错误
                res.status(500).json({
                    success: false,
                    message: '归还失败：更新图书库存时出错，请管理员检查'
                });
                return;
            }
            
            console.log("图书库存更新成功，影响行数:", bookUpdateResult.affectedRows);
            
            // 更新学生已借数量
            var updateStudentSql = "UPDATE t_student SET Lended_num = Lended_num - 1 WHERE Student_num = ?";
            queryWithArgs(updateStudentSql, [studentNum], function(err, studentUpdateResult) {
                if (err) {
                    console.error("更新学生借阅数量失败:", err);
                    console.error("SQL错误详情:", err.sqlMessage || err.message);
                    // 学生借阅数量更新失败，但前面的操作已成功，需要记录错误
                    res.status(500).json({
                        success: false,
                        message: '归还失败：更新学生借阅数量时出错，请管理员检查'
                    });
                    return;
                }
                
                console.log("学生借阅数量更新成功，影响行数:", studentUpdateResult.affectedRows);
                console.log("✅ 归还图书成功 - 借阅记录ID:", id, ", 图书编号:", bookNum);
                
                res.status(200).json({
                    success: true,
                    message: '归还成功'
                });
            });
        });
    });
};

/**
 * 获取个人信息
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.getProfile = function(req, res) {
    var studentNum = req.query.studentNum;
    
    console.log("获取个人信息 - 学号:" + studentNum);
    
    if (!studentNum) {
        res.status(400).json({
            success: false,
            message: '学号不能为空'
        });
        return;
    }
    
    StudentDao.selectByStudentNum(studentNum, function(err, student) {
        if (err) {
            console.error("获取个人信息失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        if (!student) {
            res.status(404).json({
                success: false,
                message: '学生信息不存在'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: student
        });
    });
};

/**
 * 更新个人信息
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.updateProfile = function(req, res) {
    var studentNum = req.body.studentNum;
    var telephone = req.body.telephone;
    var email = req.body.email;
    
    console.log("更新个人信息 - 学号:" + studentNum);
    
    if (!studentNum) {
        res.status(400).json({
            success: false,
            message: '学号不能为空'
        });
        return;
    }
    
    StudentDao.update({
        studentNum: studentNum,
        telephone: telephone,
        email: email
    }, function(err, result) {
        if (err) {
            console.error("更新个人信息失败:", err);
            res.status(500).json({
                success: false,
                message: '更新失败'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            message: '修改成功'
        });
    });
};

/**
 * 修改密码
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.changePassword = function(req, res) {
    var studentNum = req.body.studentNum;
    var oldPassword = req.body.oldPassword;
    var newPassword = req.body.newPassword;
    
    console.log("=== changePassword 请求 ===");
    console.log("学号:", studentNum);
    console.log("原密码:", oldPassword ? '***' : '空');
    console.log("新密码:", newPassword ? '*** (' + newPassword.length + '位)' : '空');
    
    // 参数验证
    if (!studentNum || !oldPassword || !newPassword) {
        console.log("参数验证失败: 缺少必要参数");
        return res.status(400).json({
            success: false,
            message: '参数不完整：学号、原密码和新密码都不能为空'
        });
    }
    
    // 验证新密码长度
    if (newPassword.length < 6) {
        console.log("新密码长度验证失败:", newPassword.length);
        return res.status(400).json({
            success: false,
            message: '新密码长度至少为6位'
        });
    }
    
    // 验证新密码不能和原密码相同
    if (newPassword === oldPassword) {
        console.log("新密码不能和原密码相同");
        return res.status(400).json({
            success: false,
            message: '新密码不能和原密码相同'
        });
    }
    
    StudentDao.updatePassword(studentNum, oldPassword, newPassword, function(err, result) {
        if (err) {
            console.error("修改密码失败:", err);
            return res.status(400).json({
                success: false,
                message: err.message || '修改密码失败'
            });
        }
        
        console.log("密码修改成功");
        res.status(200).json({
            success: true,
            message: '密码修改成功'
        });
    });
};

/**
 * 获取图书详情
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.getBookDetail = function(req, res) {
    var bookNum = req.params.id;
    
    console.log("获取图书详情 - 图书编号:" + bookNum);
    
    if (!bookNum) {
        res.status(400).json({
            success: false,
            message: '图书编号不能为空'
        });
        return;
    }
    
    // 学生端只能查看在库的书籍
    BookDao.selectOneWithType(bookNum, false, function(err, book) {
        if (err) {
            console.error("获取图书详情失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        if (!book) {
            res.status(404).json({
                success: false,
                message: '图书不存在'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: book
        });
    });
};

/**
 * 高级搜索图书
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.searchBooks = function(req, res) {
    var params = {
        keyword: req.query.keyword,
        typeId: req.query.typeId,
        pubCompany: req.query.pubCompany,
        minPrice: req.query.minPrice,
        maxPrice: req.query.maxPrice,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
        page: parseInt(req.query.page) || 1,
        pageSize: parseInt(req.query.pageSize) || 10
    };
    
    console.log("高级搜索图书:", params);
    
    BookDao.search(params, function(err, result) {
        if (err) {
            console.error("搜索图书失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: result
        });
    });
};

/**
 * 续借图书
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.renew = function(req, res) {
    var id = req.body.id;
    var studentNum = req.body.studentNum;
    
    console.log("续借图书 - 借阅记录ID:" + id);
    
    if (!id || !studentNum) {
        res.status(400).json({
            success: false,
            message: '参数不完整'
        });
        return;
    }
    
    // 检查借阅记录
    var checkSql = "SELECT * FROM t_book_student WHERE Id = ? AND Student_num = ? AND Status = '借阅中'";
    queryWithArgs(checkSql, [id, studentNum], function(err, records) {
        if (err) {
            console.error("查询借阅记录失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        if (!records || records.length === 0) {
            res.status(404).json({
                success: false,
                message: '借阅记录不存在'
            });
            return;
        }
        
        var record = records[0];
        
        // 检查续借次数（最多1次）
        if (record.Renew_times >= 1) {
            res.status(400).json({
                success: false,
                message: '该图书已达到最大续借次数'
            });
            return;
        }
        
        // 检查是否逾期
        var today = new Date();
        var returnDate = new Date(record.return_date);
        if (today > returnDate) {
            res.status(400).json({
                success: false,
                message: '已逾期的图书不能续借'
            });
            return;
        }
        
        // 续借（延长15天）
        var newReturnDate = new Date(record.return_date);
        newReturnDate.setDate(newReturnDate.getDate() + 15);
        
        var updateSql = "UPDATE t_book_student SET return_date = ?, Renew_times = Renew_times + 1, Last_renew_date = CURDATE() WHERE Id = ?";
        queryWithArgs(updateSql, [newReturnDate, id], function(err, result) {
            if (err) {
                console.error("续借失败:", err);
                res.status(500).json({
                    success: false,
                    message: '续借失败'
                });
                return;
            }
            
            // 发送通知
            NotificationDao.insert({
                studentNum: studentNum,
                title: '续借成功',
                content: '您已成功续借图书，新的应还日期为：' + newReturnDate.toISOString().split('T')[0],
                type: '续借成功'
            }, function() {});
            
            res.status(200).json({
                success: true,
                message: '续借成功',
                data: {
                    newReturnDate: newReturnDate.toISOString().split('T')[0]
                }
            });
        });
    });
};

/**
 * 预约图书
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.reserve = function(req, res) {
    var bookNum = req.body.bookNum;
    var studentNum = req.body.studentNum;
    
    console.log("预约图书 - 学号:" + studentNum + ", 图书编号:" + bookNum);
    
    if (!bookNum || !studentNum) {
        res.status(400).json({
            success: false,
            message: '参数不完整'
        });
        return;
    }
    
    // 检查图书是否存在
    BookDao.selectOne(bookNum, function(book) {
        // BookDao.selectOne 在错误时返回 Error，成功但无结果时返回 undefined
        if (book instanceof Error) {
            console.error("查询图书失败:", book);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        if (!book) {
            res.status(404).json({
                success: false,
                message: '图书不存在'
            });
            return;
        }
        
        // 检查是否已有库存
        if (book.Current_num > 0) {
            res.status(400).json({
                success: false,
                message: '该图书有库存，可以直接借阅'
            });
            return;
        }
        
        // 检查是否已预约
        ReservationDao.checkExists(bookNum, studentNum, function(err, exists) {
            if (err) {
                console.error("检查预约失败:", err);
                res.status(500).json({
                    success: false,
                    message: '服务器错误'
                });
                return;
            }
            
            if (exists) {
                res.status(400).json({
                    success: false,
                    message: '您已经预约了该图书'
                });
                return;
            }
            
            // 创建预约
            ReservationDao.insert({
                bookNum: bookNum,
                studentNum: studentNum
            }, function(err, result) {
                if (err) {
                    console.error("创建预约失败:", err);
                    res.status(500).json({
                        success: false,
                        message: '预约失败'
                    });
                    return;
                }
                
                // 发送通知
                NotificationDao.insert({
                    studentNum: studentNum,
                    title: '预约成功',
                    content: '您已成功预约《' + book.Book_name + '》，当图书可借时我们会通知您',
                    type: '预约成功'
                }, function() {});
                
                res.status(200).json({
                    success: true,
                    message: '预约成功'
                });
            });
        });
    });
};

/**
 * 获取我的预约
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.getMyReservations = function(req, res) {
    var studentNum = req.query.studentNum;
    
    console.log("获取我的预约 - 学号:" + studentNum);
    
    if (!studentNum) {
        res.status(400).json({
            success: false,
            message: '学号不能为空'
        });
        return;
    }
    
    ReservationDao.selectByStudent(studentNum, function(err, reservations) {
        if (err) {
            console.error("获取预约列表失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: reservations || []
        });
    });
};

/**
 * 取消预约
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.cancelReservation = function(req, res) {
    var reservationId = req.params.id;
    // DELETE 请求从查询参数获取 studentNum（因为 DELETE 请求的 body 可能不被解析）
    var studentNum = req.query.studentNum || req.body.studentNum;
    
    console.log("取消预约 - 预约ID:" + reservationId);
    
    if (!reservationId || !studentNum) {
        res.status(400).json({
            success: false,
            message: '参数不完整'
        });
        return;
    }
    
    ReservationDao.deleteOne(reservationId, function(err, result) {
        if (err) {
            console.error("取消预约失败:", err);
            res.status(500).json({
                success: false,
                message: '取消预约失败'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            message: '取消预约成功'
        });
    });
};

/**
 * 收藏图书
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.addFavorite = function(req, res) {
    var bookNum = req.body.bookNum;
    var studentNum = req.body.studentNum;
    
    console.log("收藏图书 - 学号:" + studentNum + ", 图书编号:" + bookNum);
    
    if (!bookNum || !studentNum) {
        res.status(400).json({
            success: false,
            message: '参数不完整'
        });
        return;
    }
    
    // 检查是否已收藏
    FavoriteDao.checkExists(bookNum, studentNum, function(err, exists) {
        if (err) {
            console.error("检查收藏失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        if (exists) {
            res.status(400).json({
                success: false,
                message: '您已经收藏了该图书'
            });
            return;
        }
        
        // 添加收藏
        FavoriteDao.insert({
            bookNum: bookNum,
            studentNum: studentNum
        }, function(err, result) {
            if (err) {
                console.error("收藏失败:", err);
                res.status(500).json({
                    success: false,
                    message: '收藏失败'
                });
                return;
            }
            
            res.status(200).json({
                success: true,
                message: '收藏成功'
            });
        });
    });
};

/**
 * 取消收藏
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.removeFavorite = function(req, res) {
    var bookNum = req.params.id;
    // DELETE 请求从查询参数获取 studentNum（因为 DELETE 请求的 body 可能不被解析）
    var studentNum = req.query.studentNum || req.body.studentNum;
    
    console.log("取消收藏 - 学号:" + studentNum + ", 图书编号:" + bookNum);
    
    if (!bookNum || !studentNum) {
        res.status(400).json({
            success: false,
            message: '参数不完整'
        });
        return;
    }
    
    FavoriteDao.deleteOne(bookNum, studentNum, function(err, result) {
        if (err) {
            console.error("取消收藏失败:", err);
            res.status(500).json({
                success: false,
                message: '取消收藏失败'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            message: '取消收藏成功'
        });
    });
};

/**
 * 获取我的收藏
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.getMyFavorites = function(req, res) {
    var studentNum = req.query.studentNum;
    
    console.log("获取我的收藏 - 学号:" + studentNum);
    
    if (!studentNum) {
        res.status(400).json({
            success: false,
            message: '学号不能为空'
        });
        return;
    }
    
    FavoriteDao.selectByStudent(studentNum, function(err, favorites) {
        if (err) {
            console.error("获取收藏列表失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: favorites || []
        });
    });
};

/**
 * 检查是否已收藏
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.checkFavorite = function(req, res) {
    var bookNum = req.query.bookNum;
    var studentNum = req.query.studentNum;
    
    if (!bookNum || !studentNum) {
        res.status(400).json({
            success: false,
            message: '参数不完整'
        });
        return;
    }
    
    FavoriteDao.checkExists(bookNum, studentNum, function(err, exists) {
        if (err) {
            console.error("检查收藏失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: {
                isFavorite: exists
            }
        });
    });
};

/**
 * 获取消息通知
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.getNotifications = function(req, res) {
    var studentNum = req.query.studentNum;
    
    console.log("获取消息通知 - 学号:" + studentNum);
    
    if (!studentNum) {
        res.status(400).json({
            success: false,
            message: '学号不能为空'
        });
        return;
    }
    
    NotificationDao.selectByStudent(studentNum, function(err, notifications) {
        if (err) {
            console.error("获取通知列表失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: notifications || []
        });
    });
};

/**
 * 标记通知为已读
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.markNotificationRead = function(req, res) {
    var notificationId = req.params.id;
    
    console.log("标记通知为已读 - 通知ID:" + notificationId);
    
    if (!notificationId) {
        res.status(400).json({
            success: false,
            message: '通知ID不能为空'
        });
        return;
    }
    
    NotificationDao.markAsRead(notificationId, function(err, result) {
        if (err) {
            console.error("标记已读失败:", err);
            res.status(500).json({
                success: false,
                message: '操作失败'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            message: '已标记为已读'
        });
    });
};

/**
 * 获取未读消息数量
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.getUnreadCount = function(req, res) {
    var studentNum = req.query.studentNum;
    
    if (!studentNum) {
        res.status(400).json({
            success: false,
            message: '学号不能为空'
        });
        return;
    }
    
    NotificationDao.getUnreadCount(studentNum, function(err, count) {
        if (err) {
            console.error("获取未读数量失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: {
                count: count
            }
        });
    });
};

/**
 * 获取图书馆公告
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 */
exports.getAnnouncements = function(req, res) {
    var AnnouncementDao = require('../dao/AnnouncementDao.js');
    
    AnnouncementDao.selectPublished(function(err, announcements) {
        if (err) {
            console.error("获取公告列表失败:", err);
            res.status(500).json({
                success: false,
                message: '服务器错误'
            });
            return;
        }
        
        res.status(200).json({
            success: true,
            data: announcements || []
        });
    });
};

