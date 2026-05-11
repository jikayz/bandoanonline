<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
include '../db_connect.php';

$d = json_decode(file_get_contents('php://input'), true);

function saveImage($base64_string) {
    if (strpos($base64_string, 'data:image') === false) {
        return $base64_string;
    }

    $target_dir = "../../assets/img/products/"; 
    if (!file_exists($target_dir)) { mkdir($target_dir, 0777, true); }
    
    $image_parts = explode(";base64,", $base64_string);
    $image_type_aux = explode("image/", $image_parts[0]);
    $image_type = $image_type_aux[1];
    $image_base64 = base64_decode($image_parts[1]);
    
    $file_name = uniqid() . '.' . $image_type;
    $file = $target_dir . $file_name;
    
    file_put_contents($file, $image_base64);
    
    return "./assets/img/products/" . $file_name;
}

$img_path = saveImage($d['img']);

$sql = "INSERT INTO products (title, price, img, category, description, status) 
        VALUES ('{$d['title']}', {$d['price']}, '$img_path', '{$d['category']}', '{$d['desc']}', 1)";

if ($conn->query($sql)) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => $conn->error]);
}
?>