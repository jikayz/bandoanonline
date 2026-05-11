<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php';


$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    echo json_encode(["success" => false, "message" => "Không nhận được dữ liệu"]);
    exit();
}

$code = strtoupper(trim($data['code'])); 
$type = $data['type'];
$value = (int)$data['value'];
$min = (int)$data['min'];
$max = (int)$data['max'];
$limit = (int)$data['limit'];
$start = $data['start'] != "" ? "'" . $conn->real_escape_string($data['start']) . "'" : "NULL";
$end = $data['end'] != "" ? "'" . $conn->real_escape_string($data['end']) . "'" : "NULL";
$status = (int)$data['status'];

if (empty($code)) {
    echo json_encode(["success" => false, "message" => "Vui lòng nhập Code (Mã giảm giá)"]);
    exit();
}
if ($value <= 0) {
    echo json_encode(["success" => false, "message" => "Giá trị giảm phải lớn hơn 0"]);
    exit();
}

$check_sql = "SELECT id FROM vouchers WHERE code = '$code'";
$check_result = $conn->query($check_sql);
if ($check_result->num_rows > 0) {
    echo json_encode(["success" => false, "message" => "Mã voucher '$code' đã tồn tại!"]);
    exit();
}

$sql = "INSERT INTO vouchers (code, discount_type, discount_value, min_order_value, max_discount, usage_limit, start_date, end_date, status) 
        VALUES ('$code', '$type', $value, $min, $max, $limit, $start, $end, $status)";

if ($conn->query($sql) === TRUE) {
    echo json_encode(["success" => true, "message" => "Tạo mã giảm giá thành công!"]);
} else {
    echo json_encode(["success" => false, "message" => "Lỗi Database: " . $conn->error]);
}

$conn->close();
?>