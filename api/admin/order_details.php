<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
require_once '../db_connect.php';

$sql = "SELECT od.*, p.title, p.img, p.category, 
               od.quantity as soluong, od.order_id as madon 
        FROM order_details od 
        JOIN products p ON od.product_id = p.id";

$result = $conn->query($sql);

$data = [];
if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
}
echo json_encode($data);
$conn->close();
?>