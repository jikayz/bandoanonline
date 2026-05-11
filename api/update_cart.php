<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include 'db_connect.php';

$data = json_decode(file_get_contents('php://input'), true);

if (isset($data['phone']) && isset($data['cart'])) {
    $phone = $data['phone'];
    
    $cartJSON = json_encode($data['cart'], JSON_UNESCAPED_UNICODE); 
    
    $cartEscaped = $conn->real_escape_string($cartJSON);

    $sql = "UPDATE users SET cart = '$cartEscaped' WHERE phone = '$phone'";

    if ($conn->query($sql) === TRUE) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => $conn->error]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Thiếu dữ liệu']);
}
$conn->close();
?>