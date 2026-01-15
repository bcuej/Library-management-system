-- 为 t_book 表添加 status 字段（1: 在库，0: 已下架）
-- 执行此脚本后，所有现有书籍默认状态为在库（status = 1）

ALTER TABLE t_book ADD COLUMN status INT DEFAULT 1 COMMENT '状态：1-在库，0-已下架';

-- 将现有书籍的状态设置为在库（确保所有现有数据都是有效的）
UPDATE t_book SET status = 1 WHERE status IS NULL;
