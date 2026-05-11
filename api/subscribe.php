<?php
header('Content-Type: application/json');
include 'db_connect.php';

$d = json_decode(file_get_contents('php://input'), true);
$email = $d['email'];

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Email không hợp lệ!']);
    exit;
}


$sql = "INSERT INTO subscribers (email) VALUES ('$email')";
if ($conn->query($sql)) {
    echo json_encode(['success' => true, 'message' => 'Đăng ký thành công!']);
} else {
    echo json_encode(['success' => false, 'message' => 'Lỗi lưu database']);
}
?>