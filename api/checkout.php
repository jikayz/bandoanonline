<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['user_phone']) || !isset($data['cart'])) {
    echo json_encode(['success' => false, 'message' => 'Dữ liệu không hợp lệ']);
    exit();
}

$user_phone = $data['user_phone'];
$total = $data['total_money'];
$payment = $data['payment_method'];
$address = $data['receive_address'];
$name = $data['receiver_name'];
$phone = $data['receiver_phone'];
$note = $data['note'];
$cart = $data['cart'];

$ngaygiao = isset($data['ngaygiao']) ? $data['ngaygiao'] : 'Chưa chọn';
$thoigiangiao = isset($data['thoigiangiao']) ? $data['thoigiangiao'] : 'Giao ngay';

$voucher_code = isset($data['voucher_code']) ? $data['voucher_code'] : '';
$discount_amount = isset($data['discount_amount']) ? (int)$data['discount_amount'] : 0;

$conn->begin_transaction();
try {
    $sql_order = "INSERT INTO orders (user_phone, total_money, payment_method, receive_address, receiver_name, receiver_phone, note, status, order_date, ngaygiao, thoigiangiao) 
                  VALUES ('$user_phone', $total, '$payment', '$address', '$name', '$phone', '$note', 0, NOW(), '$ngaygiao', '$thoigiangiao')";
    
    $conn->query($sql_order);
    $order_id = $conn->insert_id;

    foreach ($cart as $item) {
        $pid = $item['id'];
        $qty = $item['soluong'];
        $price = $item['price']; 
        $pnote = $item['note'] ?? '';
        $conn->query("INSERT INTO order_details (order_id, product_id, quantity, price, note) VALUES ($order_id, $pid, $qty, $price, '$pnote')");
    }
    if (!empty($voucher_code)) {
        $sql_update_voucher = "UPDATE vouchers SET used_count = used_count + 1 WHERE code = '" . $conn->real_escape_string($voucher_code) . "'";
        $conn->query($sql_update_voucher);
    }

    $conn->commit();
    echo json_encode(['success' => true, 'order_id' => $order_id]);
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
$conn->close();
?>