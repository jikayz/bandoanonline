<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php';

$data = json_decode(file_get_contents('php://input'), true);

$id = $data['id']; 
$fullname = $data['fullname'];
$phone = $data['phone'];
$email = $data['email'];
$address = $data['address'];

$check = $conn->query("SELECT * FROM users WHERE phone = '$phone' AND id != $id");

if ($check->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'Số điện thoại này đã được sử dụng bởi tài khoản khác!']);
    exit();
}

$sql = "UPDATE users SET fullname = '$fullname', phone = '$phone', email = '$email', address = '$address' WHERE id = $id";

if ($conn->query($sql) === TRUE) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'Lỗi hệ thống: ' . $conn->error]);
}

$conn->close();
?>