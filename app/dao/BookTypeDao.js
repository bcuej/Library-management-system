var connection = require('../db/connection');
var queryWithArgs = connection.queryWithArgs;
var query = connection.query;

/*
             输入       	输出
insert       BookType       信息
delete       BookType.id    信息
modify       BookType       信息
selectAll    无         	[BookType]     
selectOne    BookType.id    BookType
 */

var insert = function(bookType, callback) {
    console.log("bookType:" + JSON.stringify(bookType));
    
    // 查找最小的未使用的编号
    // 策略：
    // 1. 查询所有已使用的编号，找到最小的空缺（gap）
    // 2. 如果存在空缺（1 到 max 之间的空缺），使用最小的空缺
    // 3. 如果没有空缺，使用 max + 1
    
    query("SELECT Sort_id FROM t_type ORDER BY Sort_id ASC", function(selectErr, selectRows) {
        if (selectErr) {
            console.error("查询类别编号失败:", selectErr);
            callback(selectErr);
            return;
        }
        
        var newSortId;
        
        if (!selectRows || selectRows.length === 0) {
            // 表为空，使用编号 1
            newSortId = 1;
            console.log("表中没有类别，使用编号:", newSortId);
        } else {
            // 获取所有已使用的编号
            var usedNumbers = selectRows.map(function(row) {
                return parseInt(row.Sort_id);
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
                    newSortId = i;
                    foundGap = true;
                    console.log("✅ 找到空缺编号:", newSortId, "(当前最大编号:", maxNum, ")");
                    break;
                }
            }
            
            if (!foundGap) {
                // 没有空缺，使用最大编号 + 1
                newSortId = maxNum + 1;
                console.log("没有空缺，当前最大编号:", maxNum, "新类别编号:", newSortId);
            }
        }
        
        var obj = {
            Sort_id: newSortId,  // 手动指定编号
            Sort_name: bookType.typeName || ''
        };
        
        console.log("准备插入数据库的对象:", JSON.stringify(obj, null, 2));
        console.log("计算得到的新编号:", newSortId);
        
        // 在插入前，先重置 AUTO_INCREMENT 为当前新编号
        // 这很重要：如果 AUTO_INCREMENT 的值大于我们指定的编号，MySQL可能会使用AUTO_INCREMENT的值
        // 通过先重置，确保我们指定的编号会被使用
        var resetAutoIncSql = "ALTER TABLE t_type AUTO_INCREMENT = " + newSortId;
        console.log("插入前重置 AUTO_INCREMENT 为:", newSortId);
        
        query(resetAutoIncSql, function(resetErr, resetResult) {
            if (resetErr) {
                console.warn("⚠️ 重置 AUTO_INCREMENT 失败（插入前）:", resetErr);
                // 继续执行，因为可能仍然可以插入
            } else {
                console.log("✅ AUTO_INCREMENT 已重置为:", newSortId, "（插入前）");
            }
            
            // 使用显式的 INSERT 语句，明确指定 Sort_id
            var sql = "INSERT INTO t_type (Sort_id, Sort_name) VALUES (?, ?)";
            var values = [
                newSortId,        // Sort_id - 手动指定
                obj.Sort_name
            ];
            
            console.log("执行SQL插入，指定编号:", newSortId);
            
            try {
                //执行插入语句，成功返回success
                queryWithArgs(sql, values, function(err, result) {
                    if (err) {
                        console.error("BookTypeDaoInsertError:", err);
                        console.error("SQL错误代码:", err.code);
                        console.error("SQL错误消息:", err.sqlMessage);
                        callback(err);
                        return;
                    }
                    console.log("BookTypeDaoInsertSuccess:", result);
                    console.log("✅ 新类别已添加，指定编号:", newSortId);
                    console.log("插入结果 - insertId:", result.insertId, "影响行数:", result.affectedRows);
                    
                    // 验证实际插入的编号 - 查询数据库中实际插入的编号
                    var verifySql = "SELECT Sort_id, Sort_name FROM t_type WHERE Sort_name = ? ORDER BY Sort_id DESC LIMIT 1";
                    queryWithArgs(verifySql, [obj.Sort_name], function(verifyErr, verifyRows) {
                        if (!verifyErr && verifyRows && verifyRows.length > 0) {
                            var actualId = verifyRows[0].Sort_id;
                            console.log("✅ 验证：数据库中实际插入的编号:", actualId, "，指定的编号:", newSortId);
                            if (actualId !== newSortId) {
                                console.warn("⚠️ 警告：实际插入的编号(", actualId, ")与指定编号(", newSortId, ")不一致！");
                            } else {
                                console.log("✅ 验证成功：编号匹配！");
                            }
                        }
                        
                        // 验证实际插入的编号（通过 insertId）
                        if (result.insertId && result.insertId !== newSortId) {
                            console.warn("⚠️ 警告：MySQL返回的insertId(", result.insertId, ")与指定编号(", newSortId, ")不一致");
                            // 但不要失败，因为可能是MySQL的行为
                        }
                        
                        // 插入成功后，更新 AUTO_INCREMENT，使其等于新编号 + 1
                        var newAutoIncrement = newSortId + 1;
                        var alterSql = "ALTER TABLE t_type AUTO_INCREMENT = " + newAutoIncrement;
                        
                        query(alterSql, function(alterErr, alterResult) {
                            if (alterErr) {
                                console.warn("⚠️ 重置 AUTO_INCREMENT 失败（插入后）:", alterErr);
                            } else {
                                console.log("✅ AUTO_INCREMENT 已更新为:", newAutoIncrement, "（插入后）");
                            }
                            callback("success");
                        });
                    });
                });
            } catch (er) {
                //错误则输出异常并输出错误
                console.error("BookTypeDaoInsertCatchError:", er);
                callback(er);
            }
        });
    });
};

exports.insert = insert;

var deleteOne = function(id, callback) {
    var sql = "DELETE FROM t_type WHERE Sort_id = ?";
    console.log('BookTypeDao deleteOne - ID:', id);
    try {
        queryWithArgs(sql, id, function(err, result) {
            if (err) {
                console.error("BookTypeDaoDeleteError:" + err);
                callback(err);
                return;
            }
            console.log("BookTypeDaoDeleteSuccess - affectedRows:", result.affectedRows);
            if (result.affectedRows === 0) {
                callback(new Error('未找到要删除的类别记录'));
            } else {
                callback(null, "success");
            }
        });
    } catch (er) {
        //错误则输出异常并输出错误
        console.error("BookTypeDaoDeleteCatchError:" + er);
        callback(er);
    }
};

exports.deleteOne = deleteOne;

var modify = function(bookType, callback) {
    var sql = "UPDATE t_type SET Sort_name = ? WHERE Sort_id = ?";
    var params = [bookType.typeName, bookType.id];
    console.log('BookTypeDao modify - SQL:', sql);
    console.log('BookTypeDao modify - Params:', params);
    try {
        //执行更新语句，使用参数化查询防止SQL注入
        queryWithArgs(sql, params, function(err, result) {
            if (err) {
                console.error("BookTypeDaoModifyError:" + err);
                callback(err);
                return;
            }
            console.log("BookTypeDaoModifySuccess - affectedRows:", result.affectedRows);
            if (result.affectedRows === 0) {
                callback(new Error('未找到要修改的类别记录'));
            } else {
                callback(null, "success");
            }
        });
    } catch (er) {
        //错误则输出异常并输出错误
        console.error("BookTypeDaoModifyCatchError:" + er);
        callback(er);
    }
};

exports.modify = modify;

var selectOne = function(id, callback){
	var sql = "SELECT * FROM t_type WHERE Sort_id = ?";
	try {
        queryWithArgs(sql, id, function(err, rows) {
            console.log("BookTypeDaoSelectOneSuccess:" + rows);
            if (err) {
                console.error("BookTypeDaoSelectOneError:" + err);
            }
            callback(rows[0]);
        });
    } catch (er) {
        //错误则输出异常并输出错误
        console.error("BookTypeDaoSelectOneCatchError:" + er);
        callback(er);
    }
};

exports.selectOne = selectOne;

var selectAll = function(callback) {
    var sql = "select * from t_type";
    try {
        //执行插入语句，成功返回success
        query(sql, function(err, rows) {
            console.log("BookTypeDaoSelectAllSuccess:" + rows);
            if (err) {
                console.error("BookTypeDaoSelectAllError:" + err);
            }
            callback(rows);
        });
    } catch (er) {
        //错误则输出异常并输出错误
        console.error("BookTypeDaoSelectAllCatchError:" + er);
        callback(er);
    }
};

exports.selectAll = selectAll;
