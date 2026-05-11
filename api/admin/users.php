<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");

include '../db_connect.php';

$sql = "SELECT * FROM users ORDER BY id DESC";

$result = $conn->query($sql);

$data = [];
if ($result && $result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $row['join'] = $row['join_date'];
        
        $data[] = $row;
    }
}
echo json_encode($data);
$conn->close();
?>