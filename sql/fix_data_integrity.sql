-- 修复数据完整性问题
-- 问题：t_book_student 表中存在 Book_num = 26 的记录，但 t_book 表中没有该书籍

-- 方案1：删除无效的借阅记录（推荐）
-- 如果这条记录是测试数据或错误数据，可以直接删除
DELETE FROM t_book_student WHERE Book_num = 26 AND Book_num NOT IN (SELECT Book_num FROM t_book);

-- 方案2：如果该书籍确实存在但被意外删除，需要先恢复书籍记录
-- INSERT INTO t_book (Book_num, Book_name, Writer, Sort_id, Price, Pub_company, Pub_date, Total_num, Current_num, Buy_date, Brief, imageName, status) 
-- VALUES (26, '未知书籍', '未知作者', 1, 0.00, NULL, CURDATE(), 0, 0, CURDATE(), '系统恢复的书籍记录', NULL, 0);

-- 验证修复结果
SELECT 
    bs.Id,
    bs.Book_num,
    b.Book_name,
    bs.Student_num,
    bs.Status
FROM t_book_student bs
LEFT JOIN t_book b ON bs.Book_num = b.Book_num
WHERE b.Book_num IS NULL;

-- 如果上面的查询返回空结果，说明数据完整性已修复
