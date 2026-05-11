<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php';

$data = json_decode(file_get_contents('php://input'), true);
$code = isset($data['code']) ? strtoupper(trim($data['code'])) : '';
$total = isset($data['total']) ? (int)$data['total'] : 0;

if (empty($code)) {
    echo json_encode(['success' => false, 'message' => 'Vui lòng nhập mã giảm giá']);
    exit();
}

$sql = "SELECT * FROM vouchers WHERE code = '$code' AND status = 1";
$result = $conn->query($sql);

if ($result->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'Mã giảm giá không tồn tại hoặc đã bị khóa']);
    exit();
}

$voucher = $result->fetch_assoc();

$today = date('Y-m-d');
if (!empty($voucher['start_date']) && $today < $voucher['start_date']) {
    echo json_encode(['success' => false, 'message' => 'Mã giảm giá chưa đến ngày sử dụng']);
    exit();
}
if (!empty($voucher['end_date']) && $today > $voucher['end_date']) {
    echo json_encode(['success' => false, 'message' => 'Mã giảm giá đã hết hạn']);
    exit();
}

if ($voucher['usage_limit'] > 0 && $voucher['used_count'] >= $voucher['usage_limit']) {
    echo json_encode(['success' => false, 'message' => 'Mã giảm giá đã hết lượt sử dụng']);
    exit();
}

if ($voucher['min_order_value'] > 0 && $total < $voucher['min_order_value']) {
    echo json_encode(['success' => false, 'message' => 'Đơn hàng chưa đạt tối thiểu ' . number_format($voucher['min_order_value'], 0, ',', '.') . 'đ']);
    exit();
}

$discount = 0;
if ($voucher['discount_type'] == 'percent') {
    $discount = ($total * $voucher['discount_value']) / 100;
} else {
    $discount = $voucher['discount_value']; 
}

if ($voucher['max_discount'] > 0 && $discount > $voucher['max_discount']) {
    $discount = $voucher['max_discount'];
}

echo json_encode([
    'success' => true,
    'message' => 'Áp dụng mã thành công!',
    'discount' => round($discount),
    'voucher_code' => $code
]);

$conn->close();
?>