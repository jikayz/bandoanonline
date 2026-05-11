<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include '../db_connect.php'; 

$d = json_decode(file_get_contents('php://input'), true);

$username = isset($d['username']) ? $d['username'] : '';
$fullname = $d['fullname'];
$phone = $d['phone'];
$password = $d['password'];
$status = $d['status'];

$check = $conn->query("SELECT * FROM users WHERE phone = '$phone' OR username = '$username'");
if($check->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'Tên tài khoản hoặc SĐT đã tồn tại']);
    exit();
}

$sql = "INSERT INTO users (username, fullname, phone, password, user_type, status, join_date) 
        VALUES ('$username', '$fullname', '$phone', '$password', 0, $status, NOW())";

if($conn->query($sql)) echo json_encode(['success' => true]);
else echo json_encode(['success' => false, 'message' => $conn->error]);

$conn->close();
?>