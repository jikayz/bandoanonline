<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include '../db_connect.php';

$sql = "SELECT id, 
               receiver_name as khachhang, 
               total_money as tongtien, 
               status as trangthai, 
               order_date as thoigiandat, 
               receiver_phone as sdtnhan, 
               receive_address as diachinhan, 
               note as ghichu, 
               receiver_name as tenguoinhan,
               payment_method,
               ngaygiao,
               thoigiangiao
        FROM orders ORDER BY order_date DESC";

$result = $conn->query($sql);

$data = [];
if ($result && $result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
}
echo json_encode($data);
$conn->close();
?>