<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['code']) || empty(trim($data['code']))) {
    echo json_encode(["success" => false, "message" => "Thiếu mã voucher để xóa"]);
    exit();
}

$code = $conn->real_escape_string(trim($data['code']));

$sql = "DELETE FROM vouchers WHERE code = '$code'";

if ($conn->query($sql) === TRUE) {
    if ($conn->affected_rows > 0) {
        echo json_encode(["success" => true, "message" => "Đã xóa mã voucher thành công"]);
    } else {
        echo json_encode(["success" => false, "message" => "Không tìm thấy mã voucher này"]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Lỗi xóa: " . $conn->error]);
}

$conn->close();
?>