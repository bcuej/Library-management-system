var mysql = require('mysql');

// 获取数据库配置类
var DBconfig = require('./DBconfig').config;

// 数据库连接池配置
var pool = mysql.createPool(DBconfig);

/**
 * 获取连接
 * @param {function} callback (err, connection)
 */
var getConnection = function(callback) {
    pool.getConnection(function(err, connection) {
        if (err) {
            console.error("与MySQL数据库建立连接失败:", err);
            callback(err, null);
        } else {
            console.log("与MySQL数据库建立连接成功");
            callback(null, connection);
        }
    });
};

exports.getConnection = getConnection;

/**
 * 执行查询
 * @param {string} queryString 查询语句
 * @param {function} callback 回调函数 func(err, rows)
 */
var query = function(queryString, callback) {
    getConnection(function(err, connection) {
        if (err) {
            callback(err, null);
            return;
        }
        console.log("queryString:", queryString);
        connection.query(queryString, function(err, rows) {
            callback(err, rows);
            connection.release();
            console.log("----------------------释放连接-------------------");
        });
    });
};

exports.query = query;

/**
 * 带参数查询
 * @param {string} queryString 查询语句
 * @param {Array} args 参数数组
 * @param {function} callback 回调函数 func(err, rows)
 */
var queryWithArgs = function(queryString, args, callback) {
    getConnection(function(err, connection) {
        if (err) {
            callback(err, null);
            return;
        }
        console.log("queryString:", queryString);
        console.log("args:", args);
        connection.query(queryString, args, function(err, rows) {
            callback(err, rows);
            connection.release();
            console.log("----------------------释放连接-------------------");
        });
    });
};

exports.queryWithArgs = queryWithArgs;

/**
 * 查询字符串格式化
 * @param {string} sql 查询语句
 * @param {Array} arr 参数数组
 * @return {string} 格式化后的查询语句
 */
var sqlFormat = function(sql, arr) {
    return mysql.format(sql, arr);
};

exports.sqlFormat = sqlFormat;
