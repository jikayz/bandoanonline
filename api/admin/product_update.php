<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
require_once '../db_connect.php';

$data = json_decode(file_get_contents('php://input'), true);

if (isset($data['id'])) {
    $id = $data['id'];
    $title = $data['title'];
    $price = $data['price'];
    $category = $data['category'];
    $desc = $data['desc'];
    $imgData = $data['img']; 

    $status = isset($data['status']) ? $data['status'] : 1; 

    $imgPath = $imgData; 

    if (strpos($imgData, 'data:image') === 0) {
        $imgParts = explode(',', $imgData);
        $imgType = explode(';', $imgParts[0])[0]; 
        $base64 = $imgParts[1];
        $decoded = base64_decode($base64);
        
        $extension = strpos($imgType, 'png') ? '.png' : '.jpg';
        $fileName = 'sp_' . time() . $extension;
        $fileUrl = '../../assets/img/products/' . $fileName; 
        
        file_put_contents($fileUrl, $decoded);
        
        $imgPath = './assets/img/products/' . $fileName;
    }

    $sql = "UPDATE products 
            SET title = '$title', price = $price, img = '$imgPath', category = '$category', description = '$desc', status = '$status' 
            WHERE id = $id";

    if ($conn->query($sql) === TRUE) {
        echo json_encode(["success" => true, "message" => "Cập nhật thành công"]);
    } else {
        echo json_encode(["success" => false, "message" => "Lỗi SQL: " . $conn->error]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Thiếu dữ liệu ID"]);
}
$conn->close();
?>