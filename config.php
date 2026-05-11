<?php
date_default_timezone_set('Asia/Ho_Chi_Minh');


$vnp_TmnCode = "GNIFY3JX";
$vnp_HashSecret = "P5M8CUQQV66PMMNDAC149VZHF6MMTY5J"; 
$vnp_Url = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
$vnp_Returnurl = "http://localhost/banhang3/vnpay_return.php";
$vnp_apiUrl = "http://sandbox.vnpayment.vn/merchant_webapi/merchant.html";
$apiUrl = "https://sandbox.vnpayment.vn/merchant_webapi/api/transaction";

$startTime = date("YmdHis");
$expire = date('YmdHis',strtotime('+15 minutes',strtotime($startTime)));