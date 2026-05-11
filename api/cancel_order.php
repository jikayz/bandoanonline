<?php
ob_start(); 
error_reporting(0); 

header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");

include 'db_connect.php';

$input = file_get_contents('php://input');
$data = json_decode($input, true);
$id = isset($data['id']) ? intval($data['id']) : 0;

ob_end_clean(); 

if ($id > 0) {
    $conn->query("SET FOREIGN_KEY_CHECKS = 0");
    $conn->query("DELETE FROM order_details WHERE order_id = $id");
    $conn->query("DELETE FROM orders WHERE id = $id");
    $conn->query("SET FOREIGN_KEY_CHECKS = 1");
    echo json_encode(["success" => true, "message" => "Đã bay màu đơn $id"]);
} else {
    echo json_encode(["success" => false, "message" => "Không nhận được ID"]);
}

$conn->close();
?>