-- 修复 t_academy 表数据缺失问题
-- 问题：t_academy 表可能没有数据，导致外键约束失败

-- 检查 t_academy 表是否存在，如果不存在则创建
CREATE TABLE IF NOT EXISTS `t_academy` (
  `Academy_id` varchar(10) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `Academy_name` varchar(50) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  PRIMARY KEY (`Academy_id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- 插入学院数据（使用 INSERT IGNORE 避免重复插入）
INSERT IGNORE INTO `t_academy` (`Academy_id`, `Academy_name`) VALUES 
('001', '计算机学院'),
('002', '文学院'),
('003', '理学院');

-- 验证数据
SELECT * FROM `t_academy` ORDER BY `Academy_id`;
