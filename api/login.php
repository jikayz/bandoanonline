<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php';

$data = json_decode(file_get_contents('php://input'), true);


$username = isset($data['username']) ? $data['username'] : ''; 
$password = $data['password'];

$sql = "SELECT * FROM users WHERE username = '$username' AND password = '$password'";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();

    if ($row['status'] == 0) {
        echo json_encode([
            'success' => false, 
            'message' => 'Tài khoản của bạn đã bị khóa!' 
        ]);
        exit(); 
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Đăng nhập thành công!',
        'user' => $row
    ]);
} else {
    echo json_encode([
        'success' => false, 
        'message' => 'Sai tên tài khoản hoặc mật khẩu!'
    ]);
}

$conn->close();
?>