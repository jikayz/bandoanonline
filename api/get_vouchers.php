<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php';

$sql = "SELECT * FROM vouchers ORDER BY id DESC";
$result = $conn->query($sql);

$vouchers = [];
if ($result && $result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $vouchers[] = $row;
    }
}

echo json_encode(["success" => true, "data" => $vouchers]);
$conn->close();
?>