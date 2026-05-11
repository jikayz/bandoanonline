<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php'; 

$data = json_decode(file_get_contents('php://input'), true);

if (isset($data['code'])) {
    $code = $data['code'];
    $type = $data['type'];
    $value = $data['value'];
    $min = $data['min'];
    $max = $data['max'];
    $limit = $data['limit'];
    
    $start = $data['start'] !== '' ? "'".$data['start']."'" : "NULL";
    $end = $data['end'] !== '' ? "'".$data['end']."'" : "NULL";
    $status = $data['status'];

    $sql = "UPDATE vouchers SET 
            discount_type = '$type', 
            discount_value = $value, 
            min_order_value = $min, 
            max_discount = $max, 
            usage_limit = $limit, 
            start_date = $start, 
            end_date = $end, 
            status = $status 
            WHERE code = '$code'";

    if($conn->query($sql)) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => $conn->error]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Thiếu dữ liệu mã voucher']);
}
$conn->close();
?>