/**
 * 消息通知数据访问层 (NotificationDao)
 * 提供对通知表 (t_notification) 的增删改查操作
 */
var connection = require('../db/connection');
var queryWithArgs = connection.queryWithArgs;
var query = connection.query;

/**
 * 添加通知
 */
var insert = function(notification, callback) {
    var sql = "INSERT INTO t_notification (Student_num, Title, Content, Type, Create_date) VALUES (?, ?, ?, ?, NOW())";
    
    try {
        queryWithArgs(sql, [
            notification.studentNum || null,
            notification.title,
            notification.content,
            notification.type
        ], function(err, result) {
            if (err) {
                console.error("NotificationDaoInsertError:" + err);
                callback(err, null);
                return;
            }
            console.log("NotificationDaoInsertSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("NotificationDaoInsertCatchError:" + er);
        callback(er, null);
    }
};

exports.insert = insert;

/**
 * 获取学生的通知列表
 */
var selectByStudent = function(studentNum, callback) {
    var sql = "SELECT * FROM t_notification " +
              "WHERE Student_num = ? OR Student_num IS NULL " +
              "ORDER BY Create_date DESC";
    
    try {
        queryWithArgs(sql, [studentNum], function(err, rows) {
            if (err) {
                console.error("NotificationDaoSelectByStudentError:" + err);
                callback(err, null);
                return;
            }
            console.log("NotificationDaoSelectByStudentSuccess:" + rows);
            callback(null, rows);
        });
    } catch (er) {
        console.error("NotificationDaoSelectByStudentCatchError:" + er);
        callback(er, null);
    }
};

exports.selectByStudent = selectByStudent;

/**
 * 标记为已读
 */
var markAsRead = function(notificationId, callback) {
    var sql = "UPDATE t_notification SET Is_read = 1 WHERE Notification_id = ?";
    
    try {
        queryWithArgs(sql, [notificationId], function(err, result) {
            if (err) {
                console.error("NotificationDaoMarkAsReadError:" + err);
                callback(err, null);
                return;
            }
            console.log("NotificationDaoMarkAsReadSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("NotificationDaoMarkAsReadCatchError:" + er);
        callback(er, null);
    }
};

exports.markAsRead = markAsRead;

/**
 * 获取未读消息数量
 */
var getUnreadCount = function(studentNum, callback) {
    var sql = "SELECT COUNT(*) as count FROM t_notification " +
              "WHERE (Student_num = ? OR Student_num IS NULL) AND Is_read = 0";
    
    try {
        queryWithArgs(sql, [studentNum], function(err, rows) {
            if (err) {
                console.error("NotificationDaoGetUnreadCountError:" + err);
                callback(err, null);
                return;
            }
            callback(null, rows[0].count || 0);
        });
    } catch (er) {
        console.error("NotificationDaoGetUnreadCountCatchError:" + er);
        callback(er, null);
    }
};

exports.getUnreadCount = getUnreadCount;

/**
 * 删除通知
 */
var deleteOne = function(notificationId, callback) {
    var sql = "DELETE FROM t_notification WHERE Notification_id = ?";
    
    try {
        queryWithArgs(sql, [notificationId], function(err, result) {
            if (err) {
                console.error("NotificationDaoDeleteError:" + err);
                callback(err, null);
                return;
            }
            console.log("NotificationDaoDeleteSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("NotificationDaoDeleteCatchError:" + er);
        callback(er, null);
    }
};

exports.deleteOne = deleteOne;

