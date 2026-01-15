/*
创建消息通知表 (t_notification)
如果表已存在，此脚本会先删除再创建
*/

SET FOREIGN_KEY_CHECKS=0;

-- 删除已存在的表
DROP TABLE IF EXISTS `t_notification`;

-- 创建消息通知表
CREATE TABLE `t_notification` (
  `Notification_id` int(11) NOT NULL AUTO_INCREMENT,
  `Student_num` varchar(15) DEFAULT NULL COMMENT '学号（NULL表示系统公告，所有学生可见）',
  `Title` varchar(100) NOT NULL COMMENT '通知标题',
  `Content` text NOT NULL COMMENT '通知内容',
  `Type` varchar(20) NOT NULL COMMENT '类型：借阅成功、归还提醒、逾期提醒、预约到书、系统公告',
  `Is_read` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否已读：0-未读，1-已读',
  `Create_date` datetime NOT NULL COMMENT '创建日期',
  PRIMARY KEY (`Notification_id`),
  KEY `FK_Notification_Student` (`Student_num`),
  CONSTRAINT `FK_Notification_Student` FOREIGN KEY (`Student_num`) REFERENCES `t_student` (`Student_num`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

SET FOREIGN_KEY_CHECKS=1;

-- 说明：
-- 1. Student_num 为 NULL 时，表示系统公告，所有学生都可以看到
-- 2. Student_num 不为 NULL 时，表示个人通知，只有该学生可以看到
-- 3. 管理员发布公告时，会为每个学生创建一条通知记录（Student_num 不为 NULL）

