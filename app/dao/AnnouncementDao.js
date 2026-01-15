/**
 * 图书馆公告数据访问层 (AnnouncementDao)
 * 提供对公告表 (t_announcement) 的增删改查操作
 */
var connection = require('../db/connection');
var queryWithArgs = connection.queryWithArgs;
var query = connection.query;

/**
 * 添加公告
 */
var insert = function(announcement, callback) {
    var sql = "INSERT INTO t_announcement (Title, Content, Admin_id, Create_date, Status) VALUES (?, ?, ?, NOW(), '已发布')";
    
    try {
        queryWithArgs(sql, [
            announcement.title,
            announcement.content,
            announcement.adminId
        ], function(err, result) {
            if (err) {
                console.error("AnnouncementDaoInsertError:" + err);
                callback(err, null);
                return;
            }
            console.log("AnnouncementDaoInsertSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("AnnouncementDaoInsertCatchError:" + er);
        callback(er, null);
    }
};

exports.insert = insert;

/**
 * 更新公告
 */
var update = function(announcement, callback) {
    var sql = "UPDATE t_announcement SET Title = ?, Content = ?, Update_date = NOW() WHERE Announcement_id = ?";
    
    try {
        queryWithArgs(sql, [
            announcement.title,
            announcement.content,
            announcement.announcementId
        ], function(err, result) {
            if (err) {
                console.error("AnnouncementDaoUpdateError:" + err);
                callback(err, null);
                return;
            }
            console.log("AnnouncementDaoUpdateSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("AnnouncementDaoUpdateCatchError:" + er);
        callback(er, null);
    }
};

exports.update = update;

/**
 * 删除公告
 */
var deleteOne = function(id, callback) {
    var sql = "DELETE FROM t_announcement WHERE Announcement_id = ?";
    
    try {
        queryWithArgs(sql, [id], function(err, result) {
            if (err) {
                console.error("AnnouncementDaoDeleteError:" + err);
                callback(err, null);
                return;
            }
            console.log("AnnouncementDaoDeleteSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("AnnouncementDaoDeleteCatchError:" + er);
        callback(er, null);
    }
};

exports.deleteOne = deleteOne;

/**
 * 获取所有公告（管理员）
 */
var selectAll = function(callback) {
    var sql = "SELECT a.*, ad.Admin_name " +
              "FROM t_announcement a " +
              "LEFT JOIN t_admin ad ON a.Admin_id = ad.Admin_id " +
              "ORDER BY a.Create_date DESC";
    
    try {
        query(sql, function(err, rows) {
            if (err) {
                console.error("AnnouncementDaoSelectAllError:" + err);
                callback(err, null);
                return;
            }
            console.log("AnnouncementDaoSelectAllSuccess:" + rows);
            callback(null, rows);
        });
    } catch (er) {
        console.error("AnnouncementDaoSelectAllCatchError:" + er);
        callback(er, null);
    }
};

exports.selectAll = selectAll;

/**
 * 获取已发布的公告（学生端）
 */
var selectPublished = function(callback) {
    var sql = "SELECT a.*, ad.Admin_name " +
              "FROM t_announcement a " +
              "LEFT JOIN t_admin ad ON a.Admin_id = ad.Admin_id " +
              "WHERE a.Status = '已发布' " +
              "ORDER BY a.Create_date DESC " +
              "LIMIT 10";
    
    try {
        query(sql, function(err, rows) {
            if (err) {
                console.error("AnnouncementDaoSelectPublishedError:" + err);
                callback(err, null);
                return;
            }
            console.log("AnnouncementDaoSelectPublishedSuccess:" + rows);
            callback(null, rows);
        });
    } catch (er) {
        console.error("AnnouncementDaoSelectPublishedCatchError:" + er);
        callback(er, null);
    }
};

exports.selectPublished = selectPublished;

/**
 * 根据ID获取公告
 */
var selectOne = function(id, callback) {
    var sql = "SELECT a.*, ad.Admin_name " +
              "FROM t_announcement a " +
              "LEFT JOIN t_admin ad ON a.Admin_id = ad.Admin_id " +
              "WHERE a.Announcement_id = ?";
    
    try {
        queryWithArgs(sql, [id], function(err, rows) {
            if (err) {
                console.error("AnnouncementDaoSelectOneError:" + err);
                callback(err, null);
                return;
            }
            callback(null, rows[0] || null);
        });
    } catch (er) {
        console.error("AnnouncementDaoSelectOneCatchError:" + er);
        callback(er, null);
    }
};

exports.selectOne = selectOne;

