//数据库链接配置类
exports.config = {
    host: '127.0.0.1',
    port: '3306',
    user: "root",
    password: "123456",
    database: "library_db",
    supportBigNumbers: true,
    bigNumberStrings: true,
    multipleStatements: true, //默认为faslse
    connectionLimit: 100 //默认为10
}
