<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
require_once './db_connect.php';

$data = json_decode(file_get_contents('php://input'), true);

$username = isset($data['username']) ? trim($data['username']) : '';
$fullname = $data['fullname'];
$phone = $data['phone'];
$password = $data['password'];
$status = 1; 

$check = "SELECT * FROM users WHERE username = '$username' OR phone = '$phone'";
$result = $conn->query($check);

if ($result->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'Tên tài khoản hoặc SĐT đã tồn tại!']);
} else {
    $sql = "INSERT INTO users (username, fullname, phone, password, status, join_date, user_type) 
            VALUES ('$username', '$fullname', '$phone', '$password', $status, NOW(), 0)";
    
    if ($conn->query($sql) === TRUE) {
        echo json_encode(['success' => true, 'message' => 'Đăng ký thành công']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Lỗi: ' . $conn->error]);
    }
}
$conn->close();
?>