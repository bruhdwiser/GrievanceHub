SELECT
    g.id,
    g.title,
    g.status,
    g.priority,
    u.full_name AS student_name,
    c.name AS category_name,
    g.created_at
FROM grievances g
JOIN users u ON g.user_id = u.id
JOIN categories c ON g.category_id = c.id;

SELECT status, COUNT(*) as count
FROM grievances
GROUP BY status;