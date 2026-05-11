<?php
header('Content-Type: application/json; charset=utf-8');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php';

$phone = isset($_GET['phone']) ? trim($_GET['phone']) : '';

if ($phone === '') {
    echo json_encode([]);
    exit;
}

$stmt = $conn->prepare("
    SELECT * 
    FROM orders 
    WHERE user_phone = ?
    ORDER BY order_date DESC
");

if (!$stmt) {
    echo json_encode([]);
    exit;
}

$stmt->bind_param("s", $phone);
$stmt->execute();
$result = $stmt->get_result();

$orders = [];

while ($row = $result->fetch_assoc()) {
    $order_id = (int)$row['id'];

    $stmt2 = $conn->prepare("
        SELECT od.*, p.title, p.img, p.category,
               od.quantity AS soluong, od.price AS price
        FROM order_details od
        JOIN products p ON od.product_id = p.id
        WHERE od.order_id = ?
    ");

    if ($stmt2) {
        $stmt2->bind_param("i", $order_id);
        $stmt2->execute();
        $details_result = $stmt2->get_result();

        $details = [];
        while ($d = $details_result->fetch_assoc()) {
            $details[] = $d;
        }
        $stmt2->close();
    } else {
        $details = [];
    }

    $row['details'] = $details;
    $row['cart'] = json_encode($details, JSON_UNESCAPED_UNICODE);

    $orders[] = $row;
}

$stmt->close();
echo json_encode($orders, JSON_UNESCAPED_UNICODE);
$conn->close();
?>