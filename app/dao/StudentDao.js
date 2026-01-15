/**
 * 学生数据访问层 (StudentDao)
 * 提供对学生表 (t_student) 的增删改查操作
 */
var connection = require('../db/connection');
var queryWithArgs = connection.queryWithArgs;
var query = connection.query;
var md5 = require('md5');

/**
 * 根据学号和密码查找学生（用于登录）
 * @param {String} studentNum - 学号
 * @param {String} password - 密码（明文，会在函数内进行MD5加密）
 * @param {Function} callback - 回调函数 callback(err, student)
 */
var selectByStudentNumAndPassword = function(studentNum, password, callback) {
    var sql = "SELECT s.*, a.Academy_name, c.Class_name " +
              "FROM t_student s " +
              "LEFT JOIN t_academy a ON s.Academy_id = a.Academy_id " +
              "LEFT JOIN t_class c ON s.Class_id = c.Class_id " +
              "WHERE s.Student_num = ? AND s.Password = ?";
    
    var passwordMd5 = md5(password); // 对密码进行MD5加密
    
    try {
        queryWithArgs(sql, [studentNum, passwordMd5], function(err, rows) {
            if (err) {
                console.error("StudentDaoSelectByNumAndPasswordError:" + err);
                callback(err, null);
                return;
            }
            console.log("StudentDaoSelectByNumAndPasswordSuccess:" + rows);
            callback(null, rows[0] || null);
        });
    } catch (er) {
        console.error("StudentDaoSelectByNumAndPasswordCatchError:" + er);
        callback(er, null);
    }
};

exports.selectByStudentNumAndPassword = selectByStudentNumAndPassword;

/**
 * 根据学号查找学生
 * @param {String} studentNum - 学号
 * @param {Function} callback - 回调函数 callback(err, student)
 */
var selectByStudentNum = function(studentNum, callback) {
    var sql = "SELECT s.*, a.Academy_name, c.Class_name " +
              "FROM t_student s " +
              "LEFT JOIN t_academy a ON s.Academy_id = a.Academy_id " +
              "LEFT JOIN t_class c ON s.Class_id = c.Class_id " +
              "WHERE s.Student_num = ?";
    
    try {
        queryWithArgs(sql, [studentNum], function(err, rows) {
            if (err) {
                console.error("StudentDaoSelectByNumError:" + err);
                callback(err, null);
                return;
            }
            console.log("StudentDaoSelectByNumSuccess:" + rows);
            callback(null, rows[0] || null);
        });
    } catch (er) {
        console.error("StudentDaoSelectByNumCatchError:" + er);
        callback(er, null);
    }
};

exports.selectByStudentNum = selectByStudentNum;

/**
 * 更新学生信息
 * @param {Object} student - 学生信息对象
 * @param {Function} callback - 回调函数 callback(err, result)
 */
var update = function(student, callback) {
    var sql = "UPDATE t_student SET Telephone = ?, Email = ? WHERE Student_num = ?";
    
    try {
        queryWithArgs(sql, [student.telephone, student.email, student.studentNum], function(err, result) {
            if (err) {
                console.error("StudentDaoUpdateError:" + err);
                callback(err, null);
                return;
            }
            console.log("StudentDaoUpdateSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("StudentDaoUpdateCatchError:" + er);
        callback(er, null);
    }
};

exports.update = update;

/**
 * 修改学生密码
 * @param {String} studentNum - 学号
 * @param {String} oldPassword - 原密码（明文）
 * @param {String} newPassword - 新密码（明文）
 * @param {Function} callback - 回调函数 callback(err, result)
 */
var updatePassword = function(studentNum, oldPassword, newPassword, callback) {
    // 先验证原密码
    selectByStudentNumAndPassword(studentNum, oldPassword, function(err, student) {
        if (err) {
            callback(err, null);
            return;
        }
        
        if (!student) {
            callback(new Error('原密码错误'), null);
            return;
        }
        
        // 更新密码
        var sql = "UPDATE t_student SET Password = ? WHERE Student_num = ?";
        var newPasswordMd5 = md5(newPassword);
        
        try {
            queryWithArgs(sql, [newPasswordMd5, studentNum], function(err, result) {
                if (err) {
                    console.error("StudentDaoUpdatePasswordError:" + err);
                    callback(err, null);
                    return;
                }
                console.log("StudentDaoUpdatePasswordSuccess:" + result);
                callback(null, result);
            });
        } catch (er) {
            console.error("StudentDaoUpdatePasswordCatchError:" + er);
            callback(er, null);
        }
    });
};

exports.updatePassword = updatePassword;

/**
 * 获取学生的借阅记录
 * @param {String} studentNum - 学号
 * @param {Function} callback - 回调函数 callback(err, rows)
 */
var selectBorrowRecords = function(studentNum, callback) {
    var sql = "SELECT bs.*, b.Book_name, b.Writer " +
              "FROM t_book_student bs " +
              "LEFT JOIN t_book b ON bs.Book_num = b.Book_num " +
              "WHERE bs.Student_num = ? AND bs.Status = '借阅中' " +
              "ORDER BY bs.borrow_date DESC";
    
    try {
        queryWithArgs(sql, [studentNum], function(err, rows) {
            if (err) {
                console.error("StudentDaoSelectBorrowRecordsError:" + err);
                callback(err, null);
                return;
            }
            console.log("StudentDaoSelectBorrowRecordsSuccess:" + rows);
            callback(null, rows);
        });
    } catch (er) {
        console.error("StudentDaoSelectBorrowRecordsCatchError:" + er);
        callback(er, null);
    }
};

exports.selectBorrowRecords = selectBorrowRecords;

/**
 * 获取所有学生（管理员，支持分页和搜索）
 */
var selectAll = function(params, callback) {
    var page = params.page || 1;
    var pageSize = params.pageSize || 10;
    var offset = (page - 1) * pageSize;
    var search = params.search || '';
    
    var whereClause = "1=1";
    var queryParams = [];
    
    if (search) {
        whereClause += " AND (s.Student_num LIKE ? OR s.Student_name LIKE ? OR a.Academy_name LIKE ? OR c.Class_name LIKE ?)";
        var searchPattern = '%' + search + '%';
        queryParams = [searchPattern, searchPattern, searchPattern, searchPattern];
    }
    
    var sql = "SELECT s.*, a.Academy_name, c.Class_name " +
              "FROM t_student s " +
              "LEFT JOIN t_academy a ON s.Academy_id = a.Academy_id " +
              "LEFT JOIN t_class c ON s.Class_id = c.Class_id " +
              "WHERE " + whereClause + " " +
              "ORDER BY s.Student_num " +
              "LIMIT ? OFFSET ?";
    
    queryParams.push(pageSize, offset);
    
    try {
        queryWithArgs(sql, queryParams, function(err, rows) {
            if (err) {
                console.error("StudentDaoSelectAllError:" + err);
                callback(err, null);
                return;
            }
            
            // 获取总数
            var countSql = "SELECT COUNT(*) as total FROM t_student s " +
                          "LEFT JOIN t_academy a ON s.Academy_id = a.Academy_id " +
                          "LEFT JOIN t_class c ON s.Class_id = c.Class_id " +
                          "WHERE " + whereClause;
            
            var countParams = search ? [searchPattern, searchPattern, searchPattern, searchPattern] : [];
            queryWithArgs(countSql, countParams, function(err2, countRows) {
                if (err2) {
                    console.error("StudentDaoSelectAllCountError:" + err2);
                    callback(err2, null);
                    return;
                }
                
                callback(null, {
                    list: rows,
                    total: countRows[0].total,
                    page: page,
                    pageSize: pageSize
                });
            });
        });
    } catch (er) {
        console.error("StudentDaoSelectAllCatchError:" + er);
        callback(er, null);
    }
};

exports.selectAll = selectAll;

/**
 * 添加学生
 */
var insert = function(student, callback) {
    var sql = "INSERT INTO t_student (Student_num, Student_name, Password, Academy_id, Class_id, Sex, Telephone, Email, Lended_num, Create_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, CURDATE())";
    var passwordMd5 = md5(student.password || '123456'); // 默认密码123456
    
    try {
        queryWithArgs(sql, [
            student.studentNum,
            student.studentName,
            passwordMd5,
            student.academyId,
            student.classId,
            student.sex || null,
            student.telephone || null,
            student.email || null
        ], function(err, result) {
            if (err) {
                console.error("StudentDaoInsertError:" + err);
                callback(err, null);
                return;
            }
            console.log("StudentDaoInsertSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("StudentDaoInsertCatchError:" + er);
        callback(er, null);
    }
};

exports.insert = insert;

/**
 * 更新学生信息（管理员）
 */
var updateByAdmin = function(student, callback) {
    var sql = "UPDATE t_student SET Student_name = ?, Academy_id = ?, Class_id = ?, Sex = ?, Telephone = ?, Email = ? WHERE Student_num = ?";
    
    try {
        queryWithArgs(sql, [
            student.studentName,
            student.academyId,
            student.classId,
            student.sex || null,
            student.telephone || null,
            student.email || null,
            student.studentNum
        ], function(err, result) {
            if (err) {
                console.error("StudentDaoUpdateByAdminError:" + err);
                callback(err, null);
                return;
            }
            console.log("StudentDaoUpdateByAdminSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("StudentDaoUpdateByAdminCatchError:" + er);
        callback(er, null);
    }
};

exports.updateByAdmin = updateByAdmin;

/**
 * 删除学生
 */
var deleteOne = function(studentNum, callback) {
    var sql = "DELETE FROM t_student WHERE Student_num = ?";
    
    console.log("StudentDaoDeleteOne - 准备删除学生，学号:", studentNum);
    console.log("StudentDaoDeleteOne - SQL:", sql);
    
    try {
        queryWithArgs(sql, [studentNum], function(err, result) {
            if (err) {
                console.error("StudentDaoDeleteError:", err);
                console.error("StudentDaoDeleteError - 错误代码:", err.code);
                console.error("StudentDaoDeleteError - 错误消息:", err.message);
                callback(err, null);
                return;
            }
            console.log("StudentDaoDeleteSuccess - 删除结果:", result);
            console.log("StudentDaoDeleteSuccess - 影响行数:", result.affectedRows);
            callback(null, result);
        });
    } catch (er) {
        console.error("StudentDaoDeleteCatchError:", er);
        callback(er, null);
    }
};

exports.deleteOne = deleteOne;

/**
 * 获取学生借阅统计
 */
var getBorrowStatistics = function(studentNum, callback) {
    var sql = "SELECT " +
              "COUNT(CASE WHEN bs.Status = '借阅中' THEN 1 END) as current_borrow, " +
              "COUNT(CASE WHEN bs.Status = '已归还' THEN 1 END) as returned, " +
              "COUNT(CASE WHEN bs.Status = '逾期' THEN 1 END) as overdue, " +
              "COUNT(*) as total_borrow " +
              "FROM t_book_student bs " +
              "WHERE bs.Student_num = ?";
    
    try {
        queryWithArgs(sql, [studentNum], function(err, rows) {
            if (err) {
                console.error("StudentDaoGetBorrowStatisticsError:" + err);
                callback(err, null);
                return;
            }
            callback(null, rows[0] || {});
        });
    } catch (er) {
        console.error("StudentDaoGetBorrowStatisticsCatchError:" + er);
        callback(er, null);
    }
};

exports.getBorrowStatistics = getBorrowStatistics;

