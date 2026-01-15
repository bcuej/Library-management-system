var connection = require('../db/connection');
var queryWithArgs = connection.queryWithArgs;
var query = connection.query;

/*
             输入           输出
insert       Book           信息
delete       Book.id        信息
modify       Book           信息
selectAll    无             [Book]     
selectOne    Book.id        Book
 */

//可以考虑将insert,delete,modify,selectOne,selectAll封装成方法
//将t_book等表格独立出来变成参数传入，然后将传入的对象也封装起来
//这样的话增删查改变成公共接口
var insert = function(book, callback) {
    console.log("book:" + JSON.stringify(book));
    
    // 日期格式化函数，确保日期是 YYYY-MM-DD 格式
    function formatDate(dateValue) {
        if (!dateValue) {
            return null; // 返回 null，MySQL 会处理为 NULL 或使用默认值
        }
        
        // 如果已经是 YYYY-MM-DD 格式的字符串，直接返回
        if (typeof dateValue === 'string') {
            var dateRegex = /^\d{4}-\d{2}-\d{2}$/;
            if (dateRegex.test(dateValue)) {
                return dateValue;
            }
            
            // 尝试解析日期字符串
            var date = new Date(dateValue);
            if (!isNaN(date.getTime())) {
                var year = date.getFullYear();
                var month = String(date.getMonth() + 1).padStart(2, '0');
                var day = String(date.getDate()).padStart(2, '0');
                return year + '-' + month + '-' + day;
            }
        }
        
        // 如果是 Date 对象
        if (dateValue instanceof Date) {
            if (!isNaN(dateValue.getTime())) {
                var year = dateValue.getFullYear();
                var month = String(dateValue.getMonth() + 1).padStart(2, '0');
                var day = String(dateValue.getDate()).padStart(2, '0');
                return year + '-' + month + '-' + day;
            }
        }
        
        return null; // 无效日期
    }
    
    // 格式化日期
    var pubDate = formatDate(book.pubDate);
    var buyDate = formatDate(book.buyDate) || new Date().toISOString().split('T')[0]; // 购买日期默认为今天
    
    // 查找最小的未使用的编号
    // 策略：
    // 1. 查询所有已使用的编号，找到最小的空缺（gap）
    // 2. 如果存在空缺（1 到 max 之间的空缺），使用最小的空缺
    // 3. 如果没有空缺，使用 max + 1
    
    query("SELECT Book_num FROM t_book ORDER BY Book_num ASC", function(selectErr, selectRows) {
        if (selectErr) {
            console.error("查询书籍编号失败:", selectErr);
            callback(selectErr);
            return;
        }
        
        var newBookNum;
        
        if (!selectRows || selectRows.length === 0) {
            // 表为空，使用编号 1
            newBookNum = 1;
            console.log("表中没有书籍，使用编号:", newBookNum);
        } else {
            // 获取所有已使用的编号
            var usedNumbers = selectRows.map(function(row) {
                return parseInt(row.Book_num);
            }).sort(function(a, b) { return a - b; });
            
            console.log("已使用的编号列表:", usedNumbers);
            var maxNum = usedNumbers[usedNumbers.length - 1];
            console.log("当前最大编号:", maxNum);
            
            // 查找最小的空缺编号（从 1 开始查找）
            var foundGap = false;
            for (var i = 1; i <= maxNum; i++) {
                // 使用更高效的查找方式
                var exists = false;
                for (var j = 0; j < usedNumbers.length; j++) {
                    if (usedNumbers[j] === i) {
                        exists = true;
                        break;
                    }
                    if (usedNumbers[j] > i) {
                        // 因为已排序，如果当前元素大于i，说明i不存在
                        break;
                    }
                }
                
                if (!exists) {
                    // 找到了空缺
                    newBookNum = i;
                    foundGap = true;
                    console.log("✅ 找到空缺编号:", newBookNum, "(当前最大编号:", maxNum, ")");
                    break;
                }
            }
            
            if (!foundGap) {
                // 没有空缺，使用最大编号 + 1
                newBookNum = maxNum + 1;
                console.log("没有空缺，当前最大编号:", maxNum, "新书籍编号:", newBookNum);
            }
        }
            
            var obj = {
                Book_num:       newBookNum,  // 手动指定编号
                Book_name:      book.bookName   || '',
                Writer:         book.writer     || '',
                Sort_id:        book.typeId     || 0, //连接类别的外键
                Price:          book.price      || 0,
                Pub_company:    book.pubCompany || '',
                Pub_date:       pubDate, // 使用格式化后的日期，如果为 null，MySQL 会使用默认值或 NULL
                Total_num:      book.sum        || 0,
                Current_num:    book.currentNum || 0,
                Buy_date:       buyDate, // 购买日期
                Brief:          book.brief      || '',
                imageName:      book.imageName  || ''
            };
            
            console.log("准备插入数据库的对象:", JSON.stringify(obj, null, 2));
            console.log("计算得到的新编号:", newBookNum);
            
            // 最后验证日期格式
            if (obj.Pub_date && !/^\d{4}-\d{2}-\d{2}$/.test(obj.Pub_date)) {
                console.error("日期格式验证失败:", obj.Pub_date);
                callback(new Error('出版日期格式不正确: ' + obj.Pub_date));
                return;
            }
            
            // 在插入前，先重置 AUTO_INCREMENT 为当前新编号
            // 这很重要：如果 AUTO_INCREMENT 的值（比如20）大于我们指定的编号，MySQL可能会使用AUTO_INCREMENT的值
            // 通过先重置，确保我们指定的编号会被使用
            var resetAutoIncSql = "ALTER TABLE t_book AUTO_INCREMENT = " + newBookNum;
            console.log("插入前重置 AUTO_INCREMENT 为:", newBookNum);
            
            query(resetAutoIncSql, function(resetErr, resetResult) {
                if (resetErr) {
                    console.warn("⚠️ 重置 AUTO_INCREMENT 失败（插入前）:", resetErr);
                    // 继续执行，因为可能仍然可以插入
                } else {
                    console.log("✅ AUTO_INCREMENT 已重置为:", newBookNum, "（插入前）");
                }
                
                // 使用显式的 INSERT 语句，明确指定 Book_num，status 默认为 1（在库）
                var sql = "INSERT INTO t_book (Book_num, Book_name, Writer, Sort_id, Price, Pub_company, Pub_date, Total_num, Current_num, Buy_date, Brief, imageName, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)";
                var values = [
                    newBookNum,        // Book_num - 手动指定
                    obj.Book_name,
                    obj.Writer,
                    obj.Sort_id,
                    obj.Price,
                    obj.Pub_company,
                    obj.Pub_date,
                    obj.Total_num,
                    obj.Current_num,
                    obj.Buy_date,
                    obj.Brief,
                    obj.imageName
                ];
                
                console.log("执行SQL插入，指定编号:", newBookNum);
                
                try {
                    //执行插入语句，成功返回success
                    queryWithArgs(sql, values, function(err, result) {
                        if (err) {
                            console.error("BookDaoInsertError:", err);
                            console.error("SQL错误代码:", err.code);
                            console.error("SQL错误消息:", err.sqlMessage);
                            callback(err);
                            return;
                        }
                        console.log("BookDaoInsertSuccess:", result);
                        console.log("✅ 新书籍已添加，指定编号:", newBookNum);
                        console.log("插入结果 - insertId:", result.insertId, "影响行数:", result.affectedRows);
                        
                        // 验证实际插入的编号
                        if (result.insertId && result.insertId !== newBookNum) {
                            console.warn("⚠️ 警告：MySQL返回的insertId(", result.insertId, ")与指定编号(", newBookNum, ")不一致");
                            // 但不要失败，因为可能是MySQL的行为
                        }
                        
                        // 插入成功后，更新 AUTO_INCREMENT，使其等于新编号 + 1
                        var newAutoIncrement = newBookNum + 1;
                        var alterSql = "ALTER TABLE t_book AUTO_INCREMENT = " + newAutoIncrement;
                        
                        query(alterSql, function(alterErr, alterResult) {
                            if (alterErr) {
                                console.warn("⚠️ 重置 AUTO_INCREMENT 失败（插入后）:", alterErr);
                            } else {
                                console.log("✅ AUTO_INCREMENT 已更新为:", newAutoIncrement, "（插入后）");
                            }
                            callback("success");
                        });
                    });
                } catch (er) {
                    //错误则输出异常并输出错误
                    console.error("BookDaoInsertCatchError:", er);
                    callback(er);
                }
            });
    });
};

exports.insert = insert;

var deleteOne = function(id, callback) {
    console.log("BookDao.deleteOne - 准备下架书籍编号:", id);
    // 改为下架操作：将 status 设置为 0（已下架）
    var sql = "UPDATE t_book SET status = 0 WHERE Book_num = ?";
    try {
        queryWithArgs(sql, [id], function(err, result) {
            if (err) {
                console.error("BookDaoDeleteError:", err);
                console.error("SQL错误代码:", err.code);
                console.error("SQL错误消息:", err.sqlMessage);
                callback(err);
                return;
            }
            console.log("BookDaoDeleteSuccess - 影响行数:", result.affectedRows);
            if (result.affectedRows === 0) {
                console.warn("警告：未找到要下架的书籍，编号:", id);
                callback(new Error('未找到要下架的书籍'));
                return;
            }
            
            var bookNum = parseInt(id);
            console.log("✅ 下架成功，编号", bookNum, "已标记为下架状态");
            callback("success");
        });
    } catch (er) {
        //错误则输出异常并输出错误
        console.error("BookDaoDeleteCatchError:", er);
        callback(er);
    }
};

exports.deleteOne = deleteOne;

// 上架书籍：将 status 设置为 1（在库）
var shelfOne = function(id, callback) {
    console.log("BookDao.shelfOne - 准备上架书籍编号:", id);
    // 上架操作：将 status 设置为 1（在库）
    var sql = "UPDATE t_book SET status = 1 WHERE Book_num = ?";
    try {
        queryWithArgs(sql, [id], function(err, result) {
            if (err) {
                console.error("BookDaoShelfError:", err);
                console.error("SQL错误代码:", err.code);
                console.error("SQL错误消息:", err.sqlMessage);
                callback(err);
                return;
            }
            console.log("BookDaoShelfSuccess - 影响行数:", result.affectedRows);
            if (result.affectedRows === 0) {
                console.warn("警告：未找到要上架的书籍，编号:", id);
                callback(new Error('未找到要上架的书籍'));
                return;
            }
            
            var bookNum = parseInt(id);
            console.log("✅ 上架成功，编号", bookNum, "已标记为在库状态");
            callback("success");
        });
    } catch (er) {
        //错误则输出异常并输出错误
        console.error("BookDaoShelfCatchError:", er);
        callback(er);
    }
};

exports.shelfOne = shelfOne;

var modify = function(book, callback) {
    console.log("BookDao.modify - 接收到的数据:", JSON.stringify(book, null, 2));
    
    // 日期格式化函数，确保日期是 YYYY-MM-DD 格式
    function formatDate(dateValue) {
        if (!dateValue) {
            return null; // 返回 null，MySQL 会处理为 NULL 或使用现有值
        }
        
        // 如果已经是 YYYY-MM-DD 格式的字符串，直接返回
        if (typeof dateValue === 'string') {
            var dateRegex = /^\d{4}-\d{2}-\d{2}$/;
            if (dateRegex.test(dateValue)) {
                return dateValue;
            }
            
            // 尝试解析日期字符串
            var date = new Date(dateValue);
            if (!isNaN(date.getTime())) {
                var year = date.getFullYear();
                var month = String(date.getMonth() + 1).padStart(2, '0');
                var day = String(date.getDate()).padStart(2, '0');
                return year + '-' + month + '-' + day;
            }
        }
        
        // 如果是 Date 对象
        if (dateValue instanceof Date) {
            if (!isNaN(dateValue.getTime())) {
                var year = dateValue.getFullYear();
                var month = String(dateValue.getMonth() + 1).padStart(2, '0');
                var day = String(dateValue.getDate()).padStart(2, '0');
                return year + '-' + month + '-' + day;
            }
        }
        
        return null; // 无效日期
    }
    
    // 格式化日期
    var pubDate = formatDate(book.pubDate);
    // 注意：更新时通常不更新购买日期，保持原有值
    var buyDate = formatDate(book.buyDate); // 如果提供了则更新，否则不更新
    
    // 使用参数化查询，防止 SQL 注入
    var sql = "UPDATE t_book SET ? WHERE Book_num = ?";
    
    var obj = {
        Book_name:      book.bookName   || '',
        Writer:         book.writer     || '',
        Sort_id:        book.typeId     || 0, //连接类别的外键
        Price:          book.price      || 0,
        Pub_company:    book.pubCompany || '',
        Total_num:      book.sum        || 0,
        Current_num:    book.currentNum || 0,
        Brief:          book.brief      || '',
        imageName:      book.imageName  || ''
    };
    
    // 只有当日期有效时才更新日期字段
    if (pubDate) {
        obj.Pub_date = pubDate;
    }
    if (buyDate) {
        obj.Buy_date = buyDate;
    }
    
    // 验证日期格式
    if (obj.Pub_date && !/^\d{4}-\d{2}-\d{2}$/.test(obj.Pub_date)) {
        console.error("日期格式验证失败:", obj.Pub_date);
        callback(new Error('出版日期格式不正确: ' + obj.Pub_date));
        return;
    }

    console.log("准备更新的对象:", JSON.stringify(obj, null, 2));
    console.log("SQL:", sql);
    console.log("书籍编号:", book.id);

    try {
        //执行更新语句
        queryWithArgs(sql, [obj, book.id], function(err, rows) {
            if (err) {
                console.error("BookDaoModifyError:", err);
                console.error("SQL错误代码:", err.code);
                console.error("SQL错误消息:", err.sqlMessage);
                callback(err);
                return;
            }
            console.log("BookDaoModifySuccess - 影响行数:", rows.affectedRows);
            callback("success");
        });
    } catch (er) {
        //错误则输出异常并输出错误
        console.error("BookDaoModifyCatchError:", er);
        callback(er);
    }
};

exports.modify = modify;


var selectOne = function(id, includeOffline, callback){
    // 如果第二个参数是回调函数，说明没有传 includeOffline 参数
    if (typeof includeOffline === 'function') {
        callback = includeOffline;
        includeOffline = true; // 默认包含下架书籍（用于管理员端）
    }
    
    var sql = "SELECT * FROM t_book WHERE Book_num = ?";
    
    // 如果不包含下架书籍，只显示在库的（status = 1 或 status IS NULL，兼容旧数据）
    if (!includeOffline) {
        sql += " AND (status = 1 OR status IS NULL)";
    }
    
    try {
        queryWithArgs(sql, [id], function(err, rows) {
            console.log("BookDaoSelectOneSuccess:" + rows);
            if (err) {
                console.error("BookDaoSelectOneError:" + err);
            }
            callback(rows[0]);
        });
    } catch (er) {
        //错误则输出异常并输出错误
        console.error("BookDaoSelectOneCatchError:" + er);
        callback(er);
    }
};

exports.selectOne = selectOne;

var selectAll = function(includeOffline, callback) {
    // 如果第二个参数是回调函数，说明没有传 includeOffline 参数
    if (typeof includeOffline === 'function') {
        callback = includeOffline;
        includeOffline = false; // 默认只显示在库的书籍
    }
    
    // 使用 LEFT JOIN 并添加排序，按图书编号排序
    var sql = "SELECT t_book.*, t_type.Sort_name " +
              "FROM t_book " +
              "LEFT JOIN t_type ON t_book.Sort_id = t_type.Sort_id ";
    
    // 如果不包含下架书籍，只显示在库的（status = 1 或 status IS NULL，兼容旧数据）
    if (!includeOffline) {
        sql += "WHERE (t_book.status = 1 OR t_book.status IS NULL) ";
    }
    
    sql += "ORDER BY t_book.Book_num ASC";
    
    try {
        //执行查询语句
        query(sql, function(err, rows) {
            if (err) {
                console.error("BookDaoSelectAllError:" + err);
                callback(err);
                return;
            }
            console.log("BookDaoSelectAllSuccess - 返回 " + (rows ? rows.length : 0) + " 条记录 (包含下架:", includeOffline, ")");
            callback(rows);
        });
    } catch (er) {
        //错误则输出异常并输出错误
        console.error("BookDaoSelectAllCatchError:" + er);
        callback(er);
    }
};

exports.selectAll = selectAll;

/**
 * 高级搜索（支持分页、出版社、价格区间、出版日期等条件）
 */
var search = function(params, callback) {
    var page = params.page || 1;
    var pageSize = params.pageSize || 10;
    var offset = (page - 1) * pageSize;
    
    var whereClause = "1=1";
    var queryParams = [];
    
    // 关键词搜索（书名/作者）
    if (params.keyword) {
        whereClause += " AND (b.Book_name LIKE ? OR b.Writer LIKE ?)";
        var keywordPattern = '%' + params.keyword + '%';
        queryParams.push(keywordPattern, keywordPattern);
    }
    
    // 分类筛选
    if (params.typeId) {
        whereClause += " AND b.Sort_id = ?";
        queryParams.push(params.typeId);
    }
    
    // 出版社搜索
    if (params.pubCompany) {
        whereClause += " AND b.Pub_company LIKE ?";
        queryParams.push('%' + params.pubCompany + '%');
    }
    
    // 价格区间
    if (params.minPrice) {
        whereClause += " AND b.Price >= ?";
        queryParams.push(params.minPrice);
    }
    if (params.maxPrice) {
        whereClause += " AND b.Price <= ?";
        queryParams.push(params.maxPrice);
    }
    
    // 出版日期
    if (params.startDate) {
        whereClause += " AND b.Pub_date >= ?";
        queryParams.push(params.startDate);
    }
    if (params.endDate) {
        whereClause += " AND b.Pub_date <= ?";
        queryParams.push(params.endDate);
    }
    
    // 默认只搜索在库的书籍（status = 1 或 status IS NULL，兼容旧数据）
    // 如果 params.includeOffline 为 true，则不限制状态
    if (params.includeOffline !== true) {
        whereClause += " AND (b.status = 1 OR b.status IS NULL)";
    }
    
    var sql = "SELECT b.*, t.Sort_name " +
              "FROM t_book b " +
              "LEFT JOIN t_type t ON b.Sort_id = t.Sort_id " +
              "WHERE " + whereClause + " " +
              "ORDER BY b.Book_num ASC " +
              "LIMIT ? OFFSET ?";
    
    queryParams.push(pageSize, offset);
    
    try {
        queryWithArgs(sql, queryParams, function(err, rows) {
            if (err) {
                console.error("BookDaoSearchError:" + err);
                callback(err, null);
                return;
            }
            
            // 获取总数
            var countSql = "SELECT COUNT(*) as total FROM t_book b WHERE " + whereClause;
            var countParams = queryParams.slice(0, -2); // 移除LIMIT和OFFSET参数
            
            queryWithArgs(countSql, countParams, function(err2, countRows) {
                if (err2) {
                    console.error("BookDaoSearchCountError:" + err2);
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
        console.error("BookDaoSearchCatchError:" + er);
        callback(er, null);
    }
};

exports.search = search;

/**
 * 获取图书详情（包含分类信息）
 */
var selectOneWithType = function(id, includeOffline, callback) {
    // 如果第二个参数是回调函数，说明没有传 includeOffline 参数
    if (typeof includeOffline === 'function') {
        callback = includeOffline;
        includeOffline = false; // 默认只显示在库的书籍
    }
    
    var sql = "SELECT b.*, t.Sort_name " +
              "FROM t_book b " +
              "LEFT JOIN t_type t ON b.Sort_id = t.Sort_id " +
              "WHERE b.Book_num = ?";
    
    // 如果不包含下架书籍，只显示在库的（status = 1 或 status IS NULL，兼容旧数据）
    if (!includeOffline) {
        sql += " AND (b.status = 1 OR b.status IS NULL)";
    }
    
    try {
        queryWithArgs(sql, [id], function(err, rows) {
            if (err) {
                console.error("BookDaoSelectOneWithTypeError:" + err);
                callback(err, null);
                return;
            }
            callback(null, rows[0] || null);
        });
    } catch (er) {
        console.error("BookDaoSelectOneWithTypeCatchError:" + er);
        callback(er, null);
    }
};

exports.selectOneWithType = selectOneWithType;
