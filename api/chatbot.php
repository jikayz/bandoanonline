<?php
error_reporting(0);
ini_set('display_errors', 0);

header('Content-Type: application/json; charset=UTF-8');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");

try {
    $paths_to_check = [
        __DIR__ . '/db_connect.php',
        __DIR__ . '/../db_connect.php'
    ];

    $found_db = false;
    foreach ($paths_to_check as $path) {
        if (file_exists($path)) {
            require_once $path;
            $found_db = true;
            break;
        }
    }

    if (!$found_db) throw new Exception("Lỗi hệ thống: Không tìm thấy file db_connect.php");
    if (!isset($conn) || $conn->connect_error) throw new Exception("Lỗi kết nối CSDL");
    
    $conn->set_charset("utf8mb4");

    $apiKey = "AIzaSyChEm4Z-wKhATs3WcN8EZLGnjXnZkVazv4"; 
    if (empty($apiKey)) throw new Exception("Chưa nhập API Key!");

    $input = json_decode(file_get_contents('php://input'), true);
    $userMessage = isset($input['message']) ? $input['message'] : '';

    if (!$userMessage) {
        echo json_encode(['reply' => 'Bạn cần hỏi gì ạ?']);
        exit;
    }

    $sql = "SELECT id, title, price, category, description, img FROM products WHERE status = 1"; 
    $result = $conn->query($sql);
    $menuData = "";
    if ($result && $result->num_rows > 0) {
        while($row = $result->fetch_assoc()) {
            $price = number_format($row['price']) . "đ";
            $desc = $row['description'] ? str_replace(["\r", "\n"], " ", $row['description']) : "";
            $img = $row['img'] ? $row['img'] : "";
            
            $menuData .= "- Món: {$row['title']} | ID: {$row['id']} | Giá: {$price} | Link ảnh: {$img} | Mô tả: {$desc}\n";
        }
    } else {
        $menuData = "Menu đang cập nhật.";
    }

    $storeInfo = "
    THÔNG TIN QUÁN:
    - Tên: Phương Food 
    - Địa chỉ: 155/14 Hùng Vương, Phường Tam Kỳ, Thành phố Đà Nẵng.
    - Hotline/Zalo: 0395 554 325
    - Giờ mở cửa: 08:00 - 22:00 hàng ngày.
    - Chính sách ship: Freeship bán kính 3km cho đơn từ 200k.
    ";

    $rules = "
    QUY TẮC TRẢ LỜI:
    1. Bạn là 'Trợ lý ảo Phương Food', vui vẻ, dùng icon 😋❤️🔥.
    2. KHÔNG bịa món. Khách hỏi món không có, hãy lái sang món tương tự trong MENU.
    3. TRẢ LỜI BẰNG ĐỊNH DẠNG HTML (dùng thẻ <b> in đậm, <br> xuống dòng). Không dùng Markdown (**).
    4. QUAN TRỌNG NHẤT: Khi khách hỏi món cụ thể hoặc bạn gợi ý món ăn, BẮT BUỘC phải hiển thị thẻ HTML dưới đây để khách xem ảnh và đặt hàng. Thay thế [Link ảnh], [ID], [Tên món] lấy từ MENU HIỆN TẠI tương ứng với món đó:
    
    <div style='text-align:center; margin-top:10px; background:#fff; padding:10px; border-radius:10px; border:1px solid #eee;'>
        <img src='[Link ảnh]' style='width:100%; border-radius:8px; margin-bottom:10px;' alt='[Tên món]'>
        <button onclick='themVaoGioNgay([ID])' style='background:#B5292F; color:white; border:none; padding:8px 15px; border-radius:5px; cursor:pointer; width:100%; font-weight:bold; font-family:inherit;'>
            <i class=\"fa-light fa-basket-shopping\"></i> Đặt [Tên món] ngay
        </button>
    </div>

    5. Chỉ hiển thị khung Đặt hàng này khi thực sự giới thiệu 1-2 món cụ thể.
    6. Lê Văn Phương là sinh viên năm cuối CNTT trường Đại học Quảng Nam, đam mê web và winform app.
    7. khi khách hỏi về món ăn thì mới giới thiệu món ăn cho khách
    ";

    $prompt = "$rules\n\n$storeInfo\n\nMENU HIỆN TẠI:\n$menuData\n\nKhách hỏi: $userMessage\nTrả lời khách hàng bằng thẻ HTML:";

    $modelsToTry = [         
        "gemini-flash-lite-latest",     
    ];

    $botReply = "";
    $success = false;
    $lastError = "";

    foreach ($modelsToTry as $model) {
        $result = callGemini($model, $apiKey, $prompt);
        
        if ($result['success']) {
            $botReply = $result['reply'];
            $success = true;
            break; 
        } else {
            $lastError = $result['error'];
        }
    }

    if ($success) {
        echo json_encode(['reply' => $botReply]);
    } else {
        throw new Exception("Hệ thống đang bận. Lỗi cuối cùng: " . $lastError);
    }

} catch (Throwable $e) {
    echo json_encode(['reply' => '🔴 ' . $e->getMessage()]);
}

function callGemini($model, $apiKey, $prompt) {
    $apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/$model:generateContent?key=" . $apiKey;
    
    $data = ["contents" => [["parts" => [["text" => $prompt]]]]];
    $jsonData = json_encode($data);
    
    $ch = curl_init($apiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $jsonData);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); 
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($response === false) {
        return ['success' => false, 'error' => "CURL Error"];
    }
    
    $resultData = json_decode($response, true);

    if ($httpCode == 200 && isset($resultData['candidates'][0]['content']['parts'][0]['text'])) {
        return [
            'success' => true, 
            'reply' => $resultData['candidates'][0]['content']['parts'][0]['text']
        ];
    }
    
    $errorMsg = isset($resultData['error']['message']) ? $resultData['error']['message'] : "Unknown Error";
    return ['success' => false, 'error' => $errorMsg];
}
?>