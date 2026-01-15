-- ============================================
-- 插入测试学生数据
-- 用于测试学生前台登录功能
-- ============================================

-- 注意：执行此脚本前，请确保：
-- 1. t_academy 表中有学院数据
-- 2. t_class 表中有班级数据
-- 3. 如果没有学院和班级数据，请先插入

-- 如果学院表为空，先插入测试学院数据
INSERT INTO `t_academy` (`Academy_id`, `Academy_name`) VALUES 
('001', '计算机学院'),
('002', '文学院'),
('003', '理学院')
ON DUPLICATE KEY UPDATE Academy_name = VALUES(Academy_name);

-- 如果班级表为空，先插入测试班级数据
INSERT INTO `t_class` (`Class_id`, `Class_name`, `Academy_id`) VALUES 
('00101', '计算机1班', '001'),
('00102', '计算机2班', '001'),
('00201', '中文1班', '002')
ON DUPLICATE KEY UPDATE Class_name = VALUES(Class_name);

-- 插入测试学生数据
-- 密码说明：密码字段存储的是 MD5 加密后的密码
-- 密码 123456 的 MD5 值是：e10adc3949ba59abbe56e057f20f883e

INSERT INTO `t_student` 
(`Student_num`, `Student_name`, `Password`, `Academy_id`, `Class_id`, `Sex`, `Telephone`, `Email`, `Lended_num`, `Create_date`) 
VALUES 
-- 学生1：学号 2021001，密码 123456（MD5: e10adc3949ba59abbe56e057f20f883e）
('2021001', '张三', 'e10adc3949ba59abbe56e057f20f883e', '001', '00101', '男', '13800138001', 'zhangsan@test.com', 0, CURDATE()),

-- 学生2：学号 2021002，密码 123456（MD5: e10adc3949ba59abbe56e057f20f883e）
('2021002', '李四', 'e10adc3949ba59abbe56e057f20f883e', '001', '00102', '女', '13800138002', 'lisi@test.com', 0, CURDATE()),

-- 学生3：学号 2021003，密码 123456（MD5: e10adc3949ba59abbe56e057f20f883e）
('2021003', '王五', 'e10adc3949ba59abbe56e057f20f883e', '002', '00201', '男', '13800138003', 'wangwu@test.com', 0, CURDATE()),

-- 学生4：学号 2021004，密码 123456（MD5: e10adc3949ba59abbe56e057f20f883e）
('2021004', '赵六', 'e10adc3949ba59abbe56e057f20f883e', '001', '00101', '女', '13800138004', 'zhaoliu@test.com', 0, CURDATE()),

-- 学生5：学号 2021005，密码 123456（MD5: e10adc3949ba59abbe56e057f20f883e）
('2021005', '钱七', 'e10adc3949ba59abbe56e057f20f883e', '002', '00201', '男', '13800138005', 'qianqi@test.com', 0, CURDATE())

ON DUPLICATE KEY UPDATE Student_name = VALUES(Student_name);

-- ============================================
-- 测试账号说明：
-- ============================================
-- 学号：2021001，密码：123456，姓名：张三
-- 学号：2021002，密码：123456，姓名：李四
-- 学号：2021003，密码：123456，姓名：王五
-- 学号：2021004，密码：123456，姓名：赵六
-- 学号：2021005，密码：123456，姓名：钱七
-- ============================================

