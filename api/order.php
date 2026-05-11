<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php';

$data = json_decode(file_get_contents('php://input'), true);

$user_phone = $data['user_phone'];
$total = $data['total_money'];
$payment = $data['payment_method'];
$address = $data['receive_address'];
$name = $data['receiver_name'];
$phone = $data['receiver_phone'];
$note = $data['note'];
$ngaygiao = isset($data['ngaygiao']) ? $data['ngaygiao'] : 'Chưa cập nhật';
$thoigiangiao = isset($data['thoigiangiao']) ? $data['thoigiangiao'] : 'Chưa cập nhật';
$cart = $data['cart'];

$conn->begin_transaction();

try {
    $sql_order = "INSERT INTO orders (user_phone, total_money, payment_method, receive_address, receiver_name, receiver_phone, note, status, ngaygiao, thoigiangiao) 
                  VALUES ('$user_phone', $total, '$payment', '$address', '$name', '$phone', '$note', 0, '$ngaygiao', '$thoigiangiao')";
    if (!$conn->query($sql_order)) {
        throw new Exception("Lỗi tạo đơn hàng: " . $conn->error);
    }
    
    $order_id = $conn->insert_id;

    foreach ($cart as $item) {
        $pid = $item['id'];
        $qty = $item['soluong'];
        $price = $item['price'];
        $pnote = isset($item['note']) ? $item['note'] : ''; 
        
        $sql_detail = "INSERT INTO order_details (order_id, product_id, quantity, price, note) 
                       VALUES ($order_id, $pid, $qty, $price, '$pnote')";
        
        if (!$conn->query($sql_detail)) {
            throw new Exception("Lỗi thêm chi tiết sản phẩm ID $pid: " . $conn->error);
        }
    }

    $conn->commit();

    echo json_encode([
        'success' => true, 
        'message' => 'Tạo đơn hàng thành công',
        'order_id' => $order_id 
    ]);

} catch (Exception $e) {
    $conn->rollback();
    echo json_encode([
        'success' => false, 
        'message' => $e->getMessage()
    ]);
}

$conn->close();
?>