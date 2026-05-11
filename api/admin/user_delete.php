<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include '../db_connect.php';

$d = json_decode(file_get_contents('php://input'), true);

$id = $d['id'];

$sql = "DELETE FROM users WHERE id = $id";

if($conn->query($sql)) echo json_encode(['success' => true]);
else echo json_encode(['success' => false, 'message' => $conn->error]);

$conn->close();
?>