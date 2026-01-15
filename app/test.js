const mysql = require('mysql2');
const db = require('F:\\database_project\\Books-Management-System-master\\Books-Management-System-master\\app\\db\\DBconfig.js'
).config;

const pool = mysql.createPool(db);

pool.getConnection((err, connection) => {
    if(err) {
        console.error('数据库连接失败:', err);
    } else {
        console.log('数据库连接成功!');
        connection.release();
    }
});
