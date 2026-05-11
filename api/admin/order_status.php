<?php
header('Content-Type: application/json');
include '../db_connect.php';
$d = json_decode(file_get_contents('php://input'), true);
$sql = "UPDATE orders SET status = {$d['status']} WHERE id = {$d['id']}";
echo json_encode(['success' => $conn->query($sql)]);
?>