SET NAMES utf8mb4;
START TRANSACTION;

-- 1) บัญชีผู้บริหาร 3 คน (ถ้ามีอยู่แล้วจะข้ามให้)
INSERT INTO users (employee_id, name, department_id, role) VALUES
  ('0000001', 'Kevin John Roydhouse', NULL, 'user'),
  ('0000002', 'สุนทร ไกรตระกูล', (SELECT id FROM departments WHERE name = 'CEO Office' LIMIT 1), 'user'),
  ('0000003', 'ดร. กฤษณา สุขบุญญสถิตย์', (SELECT id FROM departments WHERE name = 'CEO Office' LIMIT 1), 'user')
ON DUPLICATE KEY UPDATE employee_id = VALUES(employee_id);

-- 2) โต๊ะ 1
INSERT INTO event_tables (code, zone, `row_number`, capacity, qr_token)
VALUES ('1', 'VIP', 1, 18, LOWER(HEX(RANDOM_BYTES(9))));

SET @table_id = LAST_INSERT_ID();

-- 3) ที่นั่ง 18 คน
INSERT INTO table_seats (table_id, seat_no, user_id) VALUES
  (@table_id, 1, (SELECT id FROM users WHERE employee_id = '6920002')), -- รัชนิกร
  (@table_id, 2, (SELECT id FROM users WHERE employee_id = '6830025')), -- เพชรสุดา
  (@table_id, 3, (SELECT id FROM users WHERE employee_id = '0000001')), -- Kevin
  (@table_id, 4, (SELECT id FROM users WHERE employee_id = '0000002')), -- สุนทร
  (@table_id, 5, (SELECT id FROM users WHERE employee_id = '0000003')), -- ดร. กฤษณา
  (@table_id, 6, (SELECT id FROM users WHERE employee_id = '5622506')), -- ปทุม
  (@table_id, 7, (SELECT id FROM users WHERE employee_id = '6730082')), -- ประภาภรณ์
  (@table_id, 8, (SELECT id FROM users WHERE employee_id = '6730115')), -- กุลระวี
  (@table_id, 9, (SELECT id FROM users WHERE employee_id = '6530064')), -- วิชุดา
  (@table_id, 10, (SELECT id FROM users WHERE employee_id = '6720070')), -- พรพิมล
  (@table_id, 11, (SELECT id FROM users WHERE employee_id = '6730063')), -- พิมพ์กมล
  (@table_id, 12, (SELECT id FROM users WHERE employee_id = '6730118')), -- ทรัพย์ศิริ
  (@table_id, 13, (SELECT id FROM users WHERE employee_id = '5722863')), -- ปาณิศา
  (@table_id, 14, (SELECT id FROM users WHERE employee_id = '5321594')), -- ดุลยรัชต์
  (@table_id, 15, (SELECT id FROM users WHERE employee_id = '4320191')), -- ธีระ
  (@table_id, 16, (SELECT id FROM users WHERE employee_id = '6720065')), -- ธงชัย
  (@table_id, 17, (SELECT id FROM users WHERE employee_id = '5321634')), -- กฤษณะ
  (@table_id, 18, (SELECT id FROM users WHERE employee_id = '6830058')); -- พงศ์ไพบูลย์

COMMIT;

-- ตรวจผล: ต้องได้ 18 แถว และไม่มีชื่อว่าง
SELECT s.seat_no, u.employee_id, u.name
FROM table_seats s
JOIN event_tables t ON t.id = s.table_id
LEFT JOIN users u ON u.id = s.user_id
WHERE t.code = '1'
ORDER BY s.seat_no;
