<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
require_once '../db_connect.php';

$data = json_decode(file_get_contents('php://input'), true);

if (isset($data['id'])) {
    $id = $data['id'];
    $sql = "DELETE FROM products WHERE id = $id";

    if ($conn->query($sql) === TRUE) {
        echo json_encode(["success" => true, "message" => "Xóa thành công"]);
    } else {
        echo json_encode(["success" => false, "message" => "Lỗi SQL: " . $conn->error]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Không tìm thấy ID món ăn"]);
}
$conn->close();
?>