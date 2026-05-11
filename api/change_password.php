<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php';

$data = json_decode(file_get_contents('php://input'), true);

$phone = $data['phone'];
$old_pass = $data['old_pass'];
$new_pass = $data['new_pass'];

$check = $conn->query("SELECT * FROM users WHERE phone = '$phone' AND password = '$old_pass'");

if ($check->num_rows > 0) {

    $sql = "UPDATE users SET password = '$new_pass' WHERE phone = '$phone'";
    if ($conn->query($sql) === TRUE) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Lỗi hệ thống, không thể cập nhật.']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Mật khẩu hiện tại không đúng!']);
}

$conn->close();
?>