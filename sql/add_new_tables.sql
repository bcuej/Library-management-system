/*
图书管理系统 - 新增表结构
用于支持预约、收藏、消息通知、公告等功能
*/

SET FOREIGN_KEY_CHECKS=0;

-- ============================================
-- 1. 图书预约表 (t_book_reservation)
-- ============================================
DROP TABLE IF EXISTS `t_book_reservation`;
CREATE TABLE `t_book_reservation` (
  `Reservation_id` int(11) NOT NULL AUTO_INCREMENT,
  `Book_num` int(11) NOT NULL COMMENT '图书编号',
  `Student_num` varchar(15) NOT NULL COMMENT '学号',
  `Reservation_date` datetime NOT NULL COMMENT '预约日期',
  `Status` varchar(20) NOT NULL DEFAULT '等待中' COMMENT '状态：等待中、已通知、已取消、已借阅',
  `Notify_date` datetime DEFAULT NULL COMMENT '通知日期（图书可借时）',
  `Expire_date` datetime DEFAULT NULL COMMENT '预约过期日期',
  PRIMARY KEY (`Reservation_id`),
  KEY `FK_Reservation_Book` (`Book_num`),
  KEY `FK_Reservation_Student` (`Student_num`),
  CONSTRAINT `FK_Reservation_Book` FOREIGN KEY (`Book_num`) REFERENCES `t_book` (`Book_num`),
  CONSTRAINT `FK_Reservation_Student` FOREIGN KEY (`Student_num`) REFERENCES `t_student` (`Student_num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- ============================================
-- 2. 图书收藏表 (t_book_favorite)
-- ============================================
DROP TABLE IF EXISTS `t_book_favorite`;
CREATE TABLE `t_book_favorite` (
  `Favorite_id` int(11) NOT NULL AUTO_INCREMENT,
  `Book_num` int(11) NOT NULL COMMENT '图书编号',
  `Student_num` varchar(15) NOT NULL COMMENT '学号',
  `Create_date` datetime NOT NULL COMMENT '收藏日期',
  PRIMARY KEY (`Favorite_id`),
  UNIQUE KEY `UK_Book_Student` (`Book_num`, `Student_num`),
  KEY `FK_Favorite_Book` (`Book_num`),
  KEY `FK_Favorite_Student` (`Student_num`),
  CONSTRAINT `FK_Favorite_Book` FOREIGN KEY (`Book_num`) REFERENCES `t_book` (`Book_num`),
  CONSTRAINT `FK_Favorite_Student` FOREIGN KEY (`Student_num`) REFERENCES `t_student` (`Student_num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- ============================================
-- 3. 消息通知表 (t_notification)
-- ============================================
DROP TABLE IF EXISTS `t_notification`;
CREATE TABLE `t_notification` (
  `Notification_id` int(11) NOT NULL AUTO_INCREMENT,
  `Student_num` varchar(15) DEFAULT NULL COMMENT '学号（NULL表示系统公告）',
  `Title` varchar(100) NOT NULL COMMENT '通知标题',
  `Content` text NOT NULL COMMENT '通知内容',
  `Type` varchar(20) NOT NULL COMMENT '类型：借阅成功、归还提醒、逾期提醒、预约到书、系统公告',
  `Is_read` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否已读：0-未读，1-已读',
  `Create_date` datetime NOT NULL COMMENT '创建日期',
  PRIMARY KEY (`Notification_id`),
  KEY `FK_Notification_Student` (`Student_num`),
  CONSTRAINT `FK_Notification_Student` FOREIGN KEY (`Student_num`) REFERENCES `t_student` (`Student_num`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- ============================================
-- 4. 图书馆公告表 (t_announcement)
-- ============================================
DROP TABLE IF EXISTS `t_announcement`;
CREATE TABLE `t_announcement` (
  `Announcement_id` int(11) NOT NULL AUTO_INCREMENT,
  `Title` varchar(100) NOT NULL COMMENT '公告标题',
  `Content` text NOT NULL COMMENT '公告内容',
  `Admin_id` int(11) NOT NULL COMMENT '发布管理员ID',
  `Create_date` datetime NOT NULL COMMENT '发布时间',
  `Update_date` datetime DEFAULT NULL COMMENT '更新时间',
  `Status` varchar(20) NOT NULL DEFAULT '已发布' COMMENT '状态：已发布、已下架',
  PRIMARY KEY (`Announcement_id`),
  KEY `FK_Announcement_Admin` (`Admin_id`),
  CONSTRAINT `FK_Announcement_Admin` FOREIGN KEY (`Admin_id`) REFERENCES `t_admin` (`Admin_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- ============================================
-- 5. 系统配置表 (t_system_config)
-- ============================================
DROP TABLE IF EXISTS `t_system_config`;
CREATE TABLE `t_system_config` (
  `Config_key` varchar(50) NOT NULL COMMENT '配置键',
  `Config_value` varchar(200) NOT NULL COMMENT '配置值',
  `Description` varchar(200) DEFAULT NULL COMMENT '配置说明',
  PRIMARY KEY (`Config_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- 插入默认系统配置
INSERT INTO `t_system_config` (`Config_key`, `Config_value`, `Description`) VALUES
('borrow_days', '30', '默认借阅期限（天）'),
('renew_times', '1', '续借次数限制'),
('renew_days', '15', '续借期限（天）'),
('max_borrow_num', '5', '最大借阅数量'),
('reservation_expire_days', '3', '预约过期天数（图书可借后保留天数）');

-- 修改借阅记录表，添加续借相关字段
ALTER TABLE `t_book_student` 
ADD COLUMN `Renew_times` int(11) NOT NULL DEFAULT '0' COMMENT '续借次数' AFTER `Status`,
ADD COLUMN `Last_renew_date` date DEFAULT NULL COMMENT '最后续借日期' AFTER `Renew_times`;

SET FOREIGN_KEY_CHECKS=1;

