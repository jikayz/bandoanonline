<?php
require_once("./config.php");

$vnp_SecureHash = $_GET['vnp_SecureHash'];
$inputData = array();
foreach ($_GET as $key => $value) {
    if (substr($key, 0, 4) == "vnp_") {
        $inputData[$key] = $value;
    }
}

unset($inputData['vnp_SecureHash']);
ksort($inputData);
$i = 0;
$hashData = "";
foreach ($inputData as $key => $value) {
    if ($i == 1) {
        $hashData = $hashData . '&' . urlencode($key) . "=" . urlencode($value);
    } else {
        $hashData = $hashData . urlencode($key) . "=" . urlencode($value);
        $i = 1;
    }
}

$secureHash = hash_hmac('sha512', $hashData, $vnp_HashSecret);

$amount = isset($_GET['vnp_Amount']) ? number_format($_GET['vnp_Amount'] / 100, 0, ',', '.') . ' ₫' : '0 ₫';
$orderId = isset($_GET['vnp_TxnRef']) ? $_GET['vnp_TxnRef'] : 'N/A';
$bankCode = isset($_GET['vnp_BankCode']) ? $_GET['vnp_BankCode'] : 'N/A';
$transId = isset($_GET['vnp_TransactionNo']) ? $_GET['vnp_TransactionNo'] : 'N/A';
$payDate = isset($_GET['vnp_PayDate']) ? DateTime::createFromFormat('YmdHis', $_GET['vnp_PayDate'])->format('H:i:s d/m/Y') : date('H:i:s d/m/Y');
$orderInfo = isset($_GET['vnp_OrderInfo']) ? $_GET['vnp_OrderInfo'] : '';

$queryString = $_SERVER['QUERY_STRING'];
?>

<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kết quả thanh toán - Phương Food</title>
    <link rel="stylesheet" href="./assets/font/font-awesome-pro-v6-6.2.0/css/all.min.css"/>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap" rel="stylesheet">
    
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Poppins', sans-serif;
            background-color: #f4f6f8;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            background: #fff;
            width: 100%;
            max-width: 500px;
            border-radius: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.05);
            overflow: hidden;
            text-align: center;
            animation: slideIn 0.5s ease;
        }
        @keyframes slideIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        .status-header { padding: 40px 20px; position: relative; }
        .success .status-header { background: linear-gradient(135deg, #a8e063, #56ab2f); color: white; }
        .fail .status-header { background: linear-gradient(135deg, #e52d27, #b31217); color: white; }
        
        .icon-box {
            width: 80px; height: 80px; background: rgba(255,255,255,0.2);
            border-radius: 50%; display: flex; align-items: center; justify-content: center;
            margin: 0 auto 15px; font-size: 40px;
        }
        .status-title { font-size: 24px; font-weight: 600; margin-bottom: 5px; }
        .status-desc { font-size: 14px; opacity: 0.9; }

        .order-details { padding: 20px 30px; text-align: left; }
        .detail-row {
            display: flex; justify-content: space-between;
            padding: 12px 0; border-bottom: 1px dashed #eee;
            font-size: 14px; color: #555;
        }
        .detail-row:last-child { border-bottom: none; }
        .detail-row span.label { color: #888; }
        .detail-row span.value { font-weight: 600; color: #333; text-align: right; }
        
        .amount-row {
            display: flex; justify-content: space-between; align-items: center;
            padding: 20px 0; border-bottom: 2px solid #f4f6f8; margin-bottom: 10px;
        }
        .amount-row .label { font-size: 16px; font-weight: 600; color: #333; }
        .amount-row .value { font-size: 24px; font-weight: 700; color: #e63946; }

        .actions { padding: 20px 30px 40px; display: flex; flex-direction: column; gap: 10px; }
        .btn {
            display: flex; align-items: center; justify-content: center; gap: 10px;
            padding: 14px; border-radius: 12px; text-decoration: none;
            font-weight: 600; transition: all 0.2s; border: none; cursor: pointer; font-size: 15px;
        }
        .btn-primary { background: #e63946; color: white; box-shadow: 0 4px 15px rgba(230, 57, 70, 0.3); }
        .btn-primary:hover { background: #d62828; transform: translateY(-2px); }
        
        .btn-secondary { background: #fff; color: #555; border: 1px solid #ddd; }
        .btn-secondary:hover { background: #f9f9f9; color: #333; }
        
        .btn-group { display: flex; gap: 10px; }
        .btn-group .btn { flex: 1; font-size: 14px; }
        
        /* Responsive */
        @media (max-width: 400px) {
            .btn-group { flex-direction: column; }
        }
    </style>
</head>
<body>

    <?php
    if ($secureHash == $vnp_SecureHash) {
        if ($_GET['vnp_ResponseCode'] == '00') {
    ?>
        <div class="container success">
            <div class="status-header">
                <div class="icon-box"><i class="fa-solid fa-check"></i></div>
                <h2 class="status-title">Thanh toán thành công!</h2>
                <p class="status-desc">Cảm ơn bạn đã mua hàng tại Phương Food</p>
            </div>
            
            <div class="order-details">
                <div class="amount-row">
                    <span class="label">Tổng thanh toán</span>
                    <span class="value"><?php echo $amount; ?></span>
                </div>
                <div class="detail-row">
                    <span class="label">Mã đơn hàng</span>
                    <span class="value">#<?php echo $orderId; ?></span>
                </div>
                <div class="detail-row">
                    <span class="label">Ngân hàng</span>
                    <span class="value"><?php echo $bankCode; ?></span>
                </div>
                <div class="detail-row">
                    <span class="label">Mã giao dịch</span>
                    <span class="value"><?php echo $transId; ?></span>
                </div>
                <div class="detail-row">
                    <span class="label">Thời gian</span>
                    <span class="value"><?php echo $payDate; ?></span>
                </div>
            </div>

            <div class="actions">
                <a href="index.html?<?php echo $queryString; ?>" class="btn btn-primary">
                    <i class="fa-regular fa-house"></i> Về trang chủ
                </a>
            </div>
        </div>

    <?php 
        } else { 
    ?>
        <div class="container fail">
            <div class="status-header">
                <div class="icon-box"><i class="fa-solid fa-xmark"></i></div>
                <h2 class="status-title">Thanh toán thất bại!</h2>
                <p class="status-desc">Giao dịch bị hủy hoặc xảy ra lỗi.</p>
            </div>
            
            <div class="order-details">
                <div class="detail-row">
                    <span class="label">Mã đơn hàng</span>
                    <span class="value">#<?php echo $orderId; ?></span>
                </div>
                <div class="detail-row">
                    <span class="label">Số tiền</span>
                    <span class="value"><?php echo $amount; ?></span>
                </div>
                <div class="detail-row">
                    <span class="label">Lý do lỗi</span>
                    <span class="value">Mã lỗi: <?php echo $_GET['vnp_ResponseCode']; ?></span>
                </div>
            </div>

            <div class="actions">
                <a href="index.html" class="btn btn-primary">
                    <i class="fa-regular fa-rotate-right"></i> Thử thanh toán lại
                </a>
                <a href="index.html?vnp_ResponseCode=<?php echo $_GET['vnp_ResponseCode']; ?>" class="btn btn-secondary">
                    <i class="fa-regular fa-house"></i> Về trang chủ
                </a>
            </div>
        </div>

    <?php 
        } 
    } else { 
    ?>
        <div class="container fail">
            <div class="status-header">
                <div class="icon-box"><i class="fa-solid fa-triangle-exclamation"></i></div>
                <h2 class="status-title">Lỗi xác thực!</h2>
                <p class="status-desc">Chữ ký bảo mật không hợp lệ (Sai Checksum).</p>
            </div>
            <div class="actions">
                <a href="index.html" class="btn btn-primary">Về trang chủ</a>
            </div>
        </div>
    <?php } ?>
<script>
        document.addEventListener('DOMContentLoaded', async function () {
            const responseCode = "<?php echo isset($_GET['vnp_ResponseCode']) ? $_GET['vnp_ResponseCode'] : ''; ?>";
            const txnRef = "<?php echo isset($_GET['vnp_TxnRef']) ? $_GET['vnp_TxnRef'] : ''; ?>";
            
            const realOrderId = txnRef ? txnRef.toString().split('_')[0].split('-')[0] : null;
            let currentUser = localStorage.getItem('currentuser') ? JSON.parse(localStorage.getItem('currentuser')) : null;

            if (responseCode === '00') {
                if (currentUser) {
                    currentUser.cart = [];
                    localStorage.setItem('currentuser', JSON.stringify(currentUser));

                    try {
                        await fetch('./api/update_cart.php', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                phone: currentUser.phone,
                                cart: currentUser.cart
                            })
                        });
                        console.log("Đã xóa giỏ hàng thành công!");
                    } catch (e) {
                        console.error('Lỗi đồng bộ giỏ hàng:', e);
                    }
                }
            } else if (responseCode !== '') {
                if (realOrderId) {
                    try {
                        console.log("Đang tiến hành dọn dẹp đơn hàng rác mã #" + realOrderId);
                        const res = await fetch('./api/cancel_order.php', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ id: realOrderId })
                        });
                        const data = await res.json();
                        console.log('Kết quả dọn dẹp:', data);
                    } catch (err) {
                        console.error('Lỗi khi gọi API cancel_order:', err);
                    }
                }
            }
        });
    </script>
</body>
</html>