/**
 * 图书收藏数据访问层 (FavoriteDao)
 * 提供对收藏表 (t_book_favorite) 的增删改查操作
 */
var connection = require('../db/connection');
var queryWithArgs = connection.queryWithArgs;
var query = connection.query;

/**
 * 添加收藏
 */
var insert = function(favorite, callback) {
    var sql = "INSERT INTO t_book_favorite (Book_num, Student_num, Create_date) VALUES (?, ?, NOW())";
    
    try {
        queryWithArgs(sql, [favorite.bookNum, favorite.studentNum], function(err, result) {
            if (err) {
                console.error("FavoriteDaoInsertError:" + err);
                callback(err, null);
                return;
            }
            console.log("FavoriteDaoInsertSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("FavoriteDaoInsertCatchError:" + er);
        callback(er, null);
    }
};

exports.insert = insert;

/**
 * 删除收藏
 */
var deleteOne = function(bookNum, studentNum, callback) {
    var sql = "DELETE FROM t_book_favorite WHERE Book_num = ? AND Student_num = ?";
    
    try {
        queryWithArgs(sql, [bookNum, studentNum], function(err, result) {
            if (err) {
                console.error("FavoriteDaoDeleteError:" + err);
                callback(err, null);
                return;
            }
            console.log("FavoriteDaoDeleteSuccess:" + result);
            callback(null, result);
        });
    } catch (er) {
        console.error("FavoriteDaoDeleteCatchError:" + er);
        callback(er, null);
    }
};

exports.deleteOne = deleteOne;

/**
 * 获取学生的收藏列表
 */
var selectByStudent = function(studentNum, callback) {
    var sql = "SELECT f.*, b.Book_name, b.Writer, b.Price, b.Pub_company, b.Pub_date, b.Brief, b.imageName, b.Current_num, b.Total_num, t.Sort_name " +
              "FROM t_book_favorite f " +
              "LEFT JOIN t_book b ON f.Book_num = b.Book_num " +
              "LEFT JOIN t_type t ON b.Sort_id = t.Sort_id " +
              "WHERE f.Student_num = ? " +
              "ORDER BY f.Create_date DESC";
    
    try {
        queryWithArgs(sql, [studentNum], function(err, rows) {
            if (err) {
                console.error("FavoriteDaoSelectByStudentError:" + err);
                callback(err, null);
                return;
            }
            console.log("FavoriteDaoSelectByStudentSuccess:" + rows);
            callback(null, rows);
        });
    } catch (er) {
        console.error("FavoriteDaoSelectByStudentCatchError:" + er);
        callback(er, null);
    }
};

exports.selectByStudent = selectByStudent;

/**
 * 检查是否已收藏
 */
var checkExists = function(bookNum, studentNum, callback) {
    var sql = "SELECT * FROM t_book_favorite WHERE Book_num = ? AND Student_num = ?";
    
    try {
        queryWithArgs(sql, [bookNum, studentNum], function(err, rows) {
            if (err) {
                console.error("FavoriteDaoCheckExistsError:" + err);
                callback(err, null);
                return;
            }
            callback(null, rows.length > 0);
        });
    } catch (er) {
        console.error("FavoriteDaoCheckExistsCatchError:" + er);
        callback(er, null);
    }
};

exports.checkExists = checkExists;

