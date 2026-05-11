<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include '../db_connect.php';

$d = json_decode(file_get_contents('php://input'), true);

$id = $d['id'];
$username = isset($d['username']) ? $d['username'] : '';
$fullname = $d['fullname'];
$phone = $d['phone'];
$password = $d['password'];
$status = $d['status'];
$user_type = isset($d['user_type']) ? $d['user_type'] : 0;

$sql = "UPDATE users SET 
        username='$username', 
        fullname='$fullname', 
        phone='$phone', 
        password='$password', 
        status=$status,
        user_type=$user_type 
        WHERE id=$id";

if($conn->query($sql)) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => $conn->error]);
}

$conn->close();
?>