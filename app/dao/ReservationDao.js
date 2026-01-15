/**
 * 图书预约数据访问层 (ReservationDao)
 * 提供对预约表 (t_book_reservation) 的增删改查操作
 */
var connection = require('../db/connection');
var queryWithArgs = connection.queryWithArgs;
var query = connection.query;

/**
 * 添加预约
 */
var insert = function(reservation, callback) {
    var sql = "INSERT INTO t_book_reservation (Book_num, Student_num, Reservation_date, Status, Expire_date) VALUES (?, ?, NOW(), '等待中', DATE_ADD(NOW(), INTERVAL 3 DAY))";
    
    try {
        queryWithArgs(sql, [reservation.bookNum, reservation.studentNum], function(err, result) {
            if (err) {
                console.error("ReservationDaoInsertError:" + err);
                callback(err, null);
                return;
            }
            console.log("ReservationDaoInsertSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("ReservationDaoInsertCatchError:" + er);
        callback(er, null);
    }
};

exports.insert = insert;

/**
 * 根据ID删除预约
 */
var deleteOne = function(id, callback) {
    var sql = "DELETE FROM t_book_reservation WHERE Reservation_id = ?";
    
    try {
        queryWithArgs(sql, [id], function(err, result) {
            if (err) {
                console.error("ReservationDaoDeleteError:" + err);
                callback(err, null);
                return;
            }
            console.log("ReservationDaoDeleteSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("ReservationDaoDeleteCatchError:" + er);
        callback(er, null);
    }
};

exports.deleteOne = deleteOne;

/**
 * 更新预约状态
 */
var updateStatus = function(id, status, callback) {
    var sql = "UPDATE t_book_reservation SET Status = ?, Notify_date = CASE WHEN ? = '已通知' THEN NOW() ELSE Notify_date END WHERE Reservation_id = ?";
    
    try {
        queryWithArgs(sql, [status, status, id], function(err, result) {
            if (err) {
                console.error("ReservationDaoUpdateStatusError:" + err);
                callback(err, null);
                return;
            }
            console.log("ReservationDaoUpdateStatusSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("ReservationDaoUpdateStatusCatchError:" + er);
        callback(er, null);
    }
};

exports.updateStatus = updateStatus;

/**
 * 获取学生的预约列表
 */
var selectByStudent = function(studentNum, callback) {
    var sql = "SELECT r.*, b.Book_name, b.Writer, b.imageName, b.Current_num " +
              "FROM t_book_reservation r " +
              "LEFT JOIN t_book b ON r.Book_num = b.Book_num " +
              "WHERE r.Student_num = ? " +
              "ORDER BY r.Reservation_date DESC";
    
    try {
        queryWithArgs(sql, [studentNum], function(err, rows) {
            if (err) {
                console.error("ReservationDaoSelectByStudentError:" + err);
                callback(err, null);
                return;
            }
            console.log("ReservationDaoSelectByStudentSuccess:" + rows);
            callback(null, rows);
        });
    } catch (er) {
        console.error("ReservationDaoSelectByStudentCatchError:" + er);
        callback(er, null);
    }
};

exports.selectByStudent = selectByStudent;

/**
 * 获取所有预约（管理员）
 */
var selectAll = function(callback) {
    var sql = "SELECT r.*, b.Book_name, b.Writer, b.Current_num, s.Student_name, s.Telephone, s.Email " +
              "FROM t_book_reservation r " +
              "LEFT JOIN t_book b ON r.Book_num = b.Book_num " +
              "LEFT JOIN t_student s ON r.Student_num = s.Student_num " +
              "ORDER BY r.Reservation_date DESC";
    
    try {
        query(sql, function(err, rows) {
            if (err) {
                console.error("ReservationDaoSelectAllError:" + err);
                callback(err, null);
                return;
            }
            console.log("ReservationDaoSelectAllSuccess:" + rows);
            callback(null, rows);
        });
    } catch (er) {
        console.error("ReservationDaoSelectAllCatchError:" + er);
        callback(er, null);
    }
};

exports.selectAll = selectAll;

/**
 * 检查是否已预约
 */
var checkExists = function(bookNum, studentNum, callback) {
    var sql = "SELECT * FROM t_book_reservation WHERE Book_num = ? AND Student_num = ? AND Status IN ('等待中', '已通知')";
    
    try {
        queryWithArgs(sql, [bookNum, studentNum], function(err, rows) {
            if (err) {
                console.error("ReservationDaoCheckExistsError:" + err);
                callback(err, null);
                return;
            }
            callback(null, rows.length > 0);
        });
    } catch (er) {
        console.error("ReservationDaoCheckExistsCatchError:" + er);
        callback(er, null);
    }
};

exports.checkExists = checkExists;

/**
 * 获取某图书的预约列表（按预约时间排序）
 */
var selectByBook = function(bookNum, callback) {
    var sql = "SELECT r.*, s.Student_name, s.Telephone, s.Email " +
              "FROM t_book_reservation r " +
              "LEFT JOIN t_student s ON r.Student_num = s.Student_num " +
              "WHERE r.Book_num = ? AND r.Status = '等待中' " +
              "ORDER BY r.Reservation_date ASC";
    
    try {
        queryWithArgs(sql, [bookNum], function(err, rows) {
            if (err) {
                console.error("ReservationDaoSelectByBookError:" + err);
                callback(err, null);
                return;
            }
            callback(null, rows);
        });
    } catch (er) {
        console.error("ReservationDaoSelectByBookCatchError:" + er);
        callback(er, null);
    }
};

exports.selectByBook = selectByBook;

