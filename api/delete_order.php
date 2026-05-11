<?php
error_reporting(E_ALL);
ini_set('display_errors', 0); 

header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");

if (!file_exists('db_connect.php')) {
    echo json_encode(['success' => false, 'message' => 'Không tìm thấy file db_connect.php']);
    exit;
}

require_once 'db_connect.php';

$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (isset($data['id'])) {
    $order_id = $data['id'];

    $conn->begin_transaction();

    try {
        $sql_detail = "DELETE FROM order_details WHERE order_id = $order_id";
        if (!$conn->query($sql_detail)) {
            throw new Exception("Lỗi xóa chi tiết: " . $conn->error);
        }

        $sql_order = "DELETE FROM orders WHERE id = $order_id";
        if (!$conn->query($sql_order)) {
            throw new Exception("Lỗi xóa đơn hàng: " . $conn->error);
        }

        $conn->commit();
        echo json_encode(['success' => true, 'message' => 'Xóa thành công']);

    } catch (Exception $e) {
        $conn->rollback();
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Không nhận được ID đơn hàng']);
}

$conn->close();
?>