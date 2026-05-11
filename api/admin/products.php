<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
require_once '../db_connect.php'; 

$sql = "SELECT * FROM products ORDER BY id DESC";
$result = $conn->query($sql);

$data = [];
if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $row['desc'] = $row['description'];
        $data[] = $row;
    }
}
echo json_encode($data);
$conn->close();
?>