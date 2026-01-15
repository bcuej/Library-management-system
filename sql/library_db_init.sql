/*
图书管理系统 - 完整数据库初始化脚本
数据库名称：library_db
包含：管理员表、学生表、图书表、借阅记录表等所有相关表
*/

SET FOREIGN_KEY_CHECKS=0;

-- ============================================
-- 1. 学院表 (t_academy)
-- ============================================
DROP TABLE IF EXISTS `t_academy`;
CREATE TABLE `t_academy` (
  `Academy_id` varchar(10) NOT NULL,
  `Academy_name` varchar(30) NOT NULL,
  PRIMARY KEY (`Academy_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- ============================================
-- 2. 班级表 (t_class)
-- ============================================
DROP TABLE IF EXISTS `t_class`;
CREATE TABLE `t_class` (
  `Class_id` varchar(10) NOT NULL,
  `Class_name` varchar(30) NOT NULL,
  `Academy_id` varchar(10) NOT NULL,
  PRIMARY KEY (`Class_id`),
  KEY `FK_Academy` (`Academy_id`),
  CONSTRAINT `FK_Academy` FOREIGN KEY (`Academy_id`) REFERENCES `t_academy` (`Academy_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- ============================================
-- 3. 管理员表 (t_admin)
-- ============================================
DROP TABLE IF EXISTS `t_admin`;
CREATE TABLE `t_admin` (
  `Admin_id` int(11) NOT NULL AUTO_INCREMENT,
  `Admin_name` varchar(10) NOT NULL,
  `Admin_password` varchar(32) NOT NULL,
  PRIMARY KEY (`Admin_id`),
  UNIQUE KEY `Admin_id_UNIQUE` (`Admin_id`),
  UNIQUE KEY `Admin_name` (`Admin_name`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8;

-- ============================================
-- 4. 学生表 (t_student)
-- ============================================
DROP TABLE IF EXISTS `t_student`;
CREATE TABLE `t_student` (
  `Student_num` varchar(15) NOT NULL,
  `Student_name` varchar(10) NOT NULL,
  `Password` varchar(32) NOT NULL COMMENT '密码（支持MD5加密）',
  `Academy_id` varchar(10) NOT NULL,
  `Class_id` varchar(10) NOT NULL,
  `Sex` varchar(2) DEFAULT NULL,
  `Telephone` varchar(15) DEFAULT NULL,
  `Email` varchar(50) DEFAULT NULL,
  `Lended_num` int(11) NOT NULL DEFAULT '0' COMMENT '已借阅数量',
  `Create_date` date NOT NULL,
  PRIMARY KEY (`Student_num`),
  KEY `FK_Student_Academy` (`Academy_id`),
  KEY `FK_Student_Class` (`Class_id`),
  CONSTRAINT `FK_Student_Academy` FOREIGN KEY (`Academy_id`) REFERENCES `t_academy` (`Academy_id`),
  CONSTRAINT `FK_Student_Class` FOREIGN KEY (`Class_id`) REFERENCES `t_class` (`Class_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- ============================================
-- 5. 图书分类表 (t_type)
-- ============================================
DROP TABLE IF EXISTS `t_type`;
CREATE TABLE `t_type` (
  `Sort_id` int(11) NOT NULL AUTO_INCREMENT,
  `Sort_name` varchar(20) NOT NULL,
  PRIMARY KEY (`Sort_id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8;

-- ============================================
-- 6. 图书表 (t_book)
-- ============================================
DROP TABLE IF EXISTS `t_book`;
CREATE TABLE `t_book` (
  `Book_num` int(11) NOT NULL AUTO_INCREMENT,
  `Book_name` varchar(100) NOT NULL,
  `Writer` varchar(100) NOT NULL,
  `Sort_id` int(11) NOT NULL,
  `Price` decimal(5,2) DEFAULT NULL,
  `Pub_company` varchar(50) DEFAULT NULL,
  `Pub_date` date DEFAULT NULL,
  `Total_num` int(11) NOT NULL COMMENT '总数量',
  `Current_num` int(11) NOT NULL COMMENT '当前可借数量',
  `Buy_date` date NOT NULL,
  `Brief` text COMMENT '图书简介',
  `imageName` varchar(100) DEFAULT NULL COMMENT '图书封面图片',
  PRIMARY KEY (`Book_num`),
  KEY `FK_Book_Type` (`Sort_id`),
  CONSTRAINT `FK_Book_Type` FOREIGN KEY (`Sort_id`) REFERENCES `t_type` (`Sort_id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8;

-- ============================================
-- 7. 学生借阅记录表 (t_book_student)
-- ============================================
DROP TABLE IF EXISTS `t_book_student`;
CREATE TABLE `t_book_student` (
  `Id` varchar(35) NOT NULL COMMENT '借阅记录ID（UUID或时间戳+学号+图书编号）',
  `Book_num` int(11) NOT NULL,
  `Student_num` varchar(15) NOT NULL,
  `borrow_date` date NOT NULL COMMENT '借阅日期',
  `return_date` date NOT NULL COMMENT '应还日期',
  `actual_return_date` date DEFAULT NULL COMMENT '实际归还日期',
  `Money` decimal(5,2) NOT NULL DEFAULT '0.00' COMMENT '借阅费用（如有）',
  `Status` varchar(10) NOT NULL DEFAULT '借阅中' COMMENT '状态：借阅中、已归还、逾期',
  PRIMARY KEY (`Id`),
  KEY `FK_Borrow_Book` (`Book_num`),
  KEY `FK_Borrow_Student` (`Student_num`),
  CONSTRAINT `FK_Borrow_Book` FOREIGN KEY (`Book_num`) REFERENCES `t_book` (`Book_num`),
  CONSTRAINT `FK_Borrow_Student` FOREIGN KEY (`Student_num`) REFERENCES `t_student` (`Student_num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

SET FOREIGN_KEY_CHECKS=1;

-- ============================================
-- 初始化数据
-- ============================================

-- 插入学院数据
INSERT INTO `t_academy` (`Academy_id`, `Academy_name`) VALUES 
('001', '计算机学院'),
('002', '文学院'),
('003', '理学院'),
('004', '经济学院'),
('005', '医学院');

-- 插入班级数据
INSERT INTO `t_class` (`Class_id`, `Class_name`, `Academy_id`) VALUES 
('00101', '计算机1班', '001'),
('00102', '计算机2班', '001'),
('00201', '中文1班', '002'),
('00202', '中文2班', '002'),
('00301', '数学1班', '003');

-- 插入管理员数据（密码使用MD5加密）
-- admin/admin -> 21232f297a57a5a743894a0e4a801fc3
-- test/test -> 098f6bcd4621d373cade4e832627b4f6
INSERT INTO `t_admin` (`Admin_id`, `Admin_name`, `Admin_password`) VALUES 
(1, 'admin', '21232f297a57a5a743894a0e4a801fc3'),
(2, 'test', '098f6bcd4621d373cade4e832627b4f6');

-- 插入图书分类数据
INSERT INTO `t_type` (`Sort_id`, `Sort_name`) VALUES 
(1, 'JavaScript'),
(2, 'Java'),
(3, 'Python'),
(4, '文学'),
(5, '数据库'),
(6, '建筑'),
(7, '经济'),
(8, '医学'),
(9, '摄影'),
(10, '字典词典'),
(11, '政治/军事'),
(12, '儿童文本'),
(13, '科普'),
(14, '杂志/期刊');

-- 插入图书数据
INSERT INTO `t_book` 
(`Book_num`, `Book_name`, `Writer`, `Sort_id`, `Price`, `Pub_company`, `Pub_date`, `Total_num`, `Current_num`, `Buy_date`, `Brief`, `imageName`) 
VALUES 
(1, 'Java编程思想（第4版）', '[美] Bruce Eckel 著；陈昊鹏 译', 2, 73.40, '机械工业出版社', '2007-06-01', 10, 10, '2016-01-10', '《计算机科学丛书：Java编程思想（第4版）》赢得了全球程序员的广泛赞誉，即使是最晦涩的概念，在BruceEckel的文字亲和力和小而直接的编程示例面前也会化解于无形。', ''),
(2, '疯狂Java讲义（第3版）', '李刚 著', 2, 91.30, '电子工业出版社', '2014-07-01', 10, 6, '2016-01-10', 'IT图书作家李刚老师针对Java 8推出的全新升级版', ''),
(3, '轻量级Java EE企业应用实战', '李刚 著', 2, 93.60, '电子工业出版社', '2014-10-01', 10, 9, '2016-01-11', '国内知名IT图书作家李刚老师基于曾荣获中国书刊发行业协会"年度全行业**畅销品种"大奖的《轻量级Java EE企业应用实战（第3版）》全新升级', ''),
(4, '白说', '白岩松 著', 4, 27.40, '长江文艺出版社', '2015-09-01', 10, 10, '2016-01-11', '《白说》是央视新闻人白岩松继《幸福了吗》《痛并快乐着》之后的全新作品，一部"自传"式的心灵履历。', ''),
(5, '从你的全世界路过', '张嘉佳 著', 4, 24.80, '湖南文艺出版社', '2013-11-01', 20, 19, '2016-01-11', '《从你的全世界路过：让所有人心动的故事》是新媒体时代的写故事高手张嘉佳的短篇小说集。', ''),
(6, '哈利·波特纪念版', '[英] J.K.罗琳 著；马爱农，马爱新 译', 4, 222.40, '人民文学出版社', '2014-10-01', 10, 10, '2016-01-11', '《哈利·波特（中文版）（套装共7册）》共7册', ''),
(7, '数据挖掘 概念与技术（原书第3版）', '[美] Jiawei Han 等著；范明，孟小峰 译', 5, 54.90, '机械工业出版社', '2012-08-01', 10, 9, '2016-01-11', '《数据挖掘：概念与技术（原书第3版）》完整全面地讲述数据挖掘的概念、方法、技术和全新研究进展。', '');

-- 插入测试学生数据（密码使用MD5加密：123456 -> e10adc3949ba59abbe56e057f20f883e）
INSERT INTO `t_student` 
(`Student_num`, `Student_name`, `Password`, `Academy_id`, `Class_id`, `Sex`, `Telephone`, `Email`, `Lended_num`, `Create_date`) 
VALUES 
('2021001', '张三', 'e10adc3949ba59abbe56e057f20f883e', '001', '00101', '男', '13800138001', 'zhangsan@test.com', 0, CURDATE()),
('2021002', '李四', 'e10adc3949ba59abbe56e057f20f883e', '001', '00102', '女', '13800138002', 'lisi@test.com', 0, CURDATE()),
('2021003', '王五', 'e10adc3949ba59abbe56e057f20f883e', '002', '00201', '男', '13800138003', 'wangwu@test.com', 0, CURDATE()),
('2021004', '赵六', 'e10adc3949ba59abbe56e057f20f883e', '001', '00101', '女', '13800138004', 'zhaoliu@test.com', 0, CURDATE()),
('2021005', '钱七', 'e10adc3949ba59abbe56e057f20f883e', '002', '00201', '男', '13800138005', 'qianqi@test.com', 0, CURDATE());

-- ============================================
-- 数据库初始化完成
-- ============================================
-- 管理员账号：
--   用户名：admin，密码：admin
--   用户名：test，密码：test
-- 
-- 测试学生账号（密码都是 123456）：
--   学号：2021001，姓名：张三
--   学号：2021002，姓名：李四
--   学号：2021003，姓名：王五
--   学号：2021004，姓名：赵六
--   学号：2021005，姓名：钱七
-- ============================================

