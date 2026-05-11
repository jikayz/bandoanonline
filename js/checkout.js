const PHIVANCHUYEN = 30000;
let priceFinal = document.getElementById("checkout-cart-price-final");

function thanhtoanpage(option, product) {
    let today = new Date();
    let ngaymai = new Date();
    let ngaykia = new Date();
    ngaymai.setDate(today.getDate() + 1);
    ngaykia.setDate(today.getDate() + 2);
    let dateorderhtml = `<a href="javascript:;" class="pick-date active" data-date="${today}">
        <span class="text">Hôm nay</span>
        <span class="date">${today.getDate()}/${today.getMonth() + 1}</span>
        </a>
        <a href="javascript:;" class="pick-date" data-date="${ngaymai}">
            <span class="text">Ngày mai</span>
            <span class="date">${ngaymai.getDate()}/${ngaymai.getMonth() + 1}</span>
        </a>
        <a href="javascript:;" class="pick-date" data-date="${ngaykia}">
            <span class="text">Ngày kia</span>
            <span class="date">${ngaykia.getDate()}/${ngaykia.getMonth() + 1}</span>
    </a>`
    document.querySelector('.date-order').innerHTML = dateorderhtml;
    let pickdate = document.getElementsByClassName('pick-date')
    for (let i = 0; i < pickdate.length; i++) {
        pickdate[i].onclick = function () {
            document.querySelector(".pick-date.active").classList.remove("active");
            this.classList.add('active');
        }
    }

    let currentUser = JSON.parse(localStorage.getItem('currentuser'));
    if (currentUser) {
        let inputTen = document.querySelector("#tennguoinhan");
        let inputSdt = document.querySelector("#sdtnhan");
        let inputDiachi = document.querySelector("#diachinhan");

        if (inputTen) inputTen.value = currentUser.fullname;
        if (inputSdt) inputSdt.value = currentUser.phone;
        if (inputDiachi && currentUser.address) {
            inputDiachi.value = currentUser.address;
        }
    }

    let totalBillOrder = document.querySelector('.total-bill-order');
    let totalBillOrderHtml;

    switch (option) {
        case 1: 
            showProductCart();
            totalBillOrderHtml = `<div class="priceFlx">
            <div class="text">
                Tiền hàng 
                <span class="count">${getAmountCart()} món</span>
            </div>
            <div class="price-detail">
                <span id="checkout-cart-total">${vnd(getCartTotal())}</span>
            </div>
        </div>
        <div class="priceFlx chk-ship">
            <div class="text">Phí vận chuyển</div>
            <div class="price-detail chk-free-ship">
                <span>${vnd(PHIVANCHUYEN)}</span>
            </div>
        </div>`;
            priceFinal.innerText = vnd(getCartTotal() + PHIVANCHUYEN);
            break;

        case 2: 
            showProductBuyNow(product);
            totalBillOrderHtml = `<div class="priceFlx">
                <div class="text">
                    Tiền hàng 
                    <span class="count">${product.soluong} món</span>
                </div>
                <div class="price-detail">
                    <span id="checkout-cart-total">${vnd(product.soluong * product.price)}</span>
                </div>
            </div>
            <div class="priceFlx chk-ship">
                <div class="text">Phí vận chuyển</div>
                <div class="price-detail chk-free-ship">
                    <span>${vnd(PHIVANCHUYEN)}</span>
                </div>
            </div>`
            priceFinal.innerText = vnd((product.soluong * product.price) + PHIVANCHUYEN);
            break;
    }

    totalBillOrder.innerHTML = totalBillOrderHtml;

    let giaotannoi = document.querySelector('#giaotannoi');
    let tudenlay = document.querySelector('#tudenlay');
    let tudenlayGroup = document.querySelector('#tudenlay-group');
    let chkShip = document.querySelectorAll(".chk-ship");

    tudenlay.addEventListener('click', () => {
        giaotannoi.classList.remove("active");
        tudenlay.classList.add("active");
        chkShip.forEach(item => {
            item.style.display = "none";
        });
        tudenlayGroup.style.display = "block";
        
        switch (option) {
            case 1:
                priceFinal.innerText = vnd(getCartTotal());
                break;
            case 2:
                priceFinal.innerText = vnd((product.soluong * product.price));
                break;
        }
    })

    giaotannoi.addEventListener('click', () => {
        tudenlay.classList.remove("active");
        giaotannoi.classList.add("active");
        tudenlayGroup.style.display = "none";
        chkShip.forEach(item => {
            item.style.display = "flex";
        });
        
        switch (option) {
            case 1:
                priceFinal.innerText = vnd(getCartTotal() + PHIVANCHUYEN);
                break;
            case 2:
                priceFinal.innerText = vnd((product.soluong * product.price) + PHIVANCHUYEN);
                break;
        }
    })

    let btnOrder = document.querySelector(".complete-checkout-btn");
    
    let newBtnOrder = btnOrder.cloneNode(true);
    btnOrder.parentNode.replaceChild(newBtnOrder, btnOrder);
    
    if (newBtnOrder) {
        newBtnOrder.onclick = () => {
            processPaymentVNPAY();
        }
    }
}

function processPaymentVNPAY() {
    let currentUser = JSON.parse(localStorage.getItem('currentuser'));
    if (!currentUser) {
        toast({ title: 'Cảnh báo', message: 'Vui lòng đăng nhập để đặt hàng!', type: 'warning' });
        return;
    }

    let diachinhan = "";
    let hinhthucgiao = "";
    let giaotannoi = document.querySelector("#giaotannoi");
    let tudenlay = document.querySelector("#tudenlay");

    if (giaotannoi.classList.contains("active")) {
        diachinhan = document.querySelector("#diachinhan").value;
        hinhthucgiao = "Giao tận nơi";
    }
    if (tudenlay.classList.contains("active")) {
        let chinhanh1 = document.querySelector("#chinhanh-1");
        if (chinhanh1 && chinhanh1.checked) {
            diachinhan = "155/14 Hùng Vương, Phường An Mỹ, Thành Phố Đà Nẵng";
        } else {
            diachinhan = "Thôn Trung Chánh, Xã Tam Mỹ, Thành Phố Đà Nẵng";
        }
        hinhthucgiao = "Tự đến lấy";
    }

    let selectedPayment = document.querySelector('input[name="payment_method"]:checked');
    let phuongThucThanhToan = selectedPayment ? selectedPayment.value : "VNPAY";
    let paymentFinal = phuongThucThanhToan + " - " + hinhthucgiao;

    let dateElement = document.querySelector('.date-order .active');
    let deliveryDate = 'Hôm nay';
    if (dateElement) {
        let textSpan = dateElement.querySelector('.text');
        let dateSpan = dateElement.querySelector('.date');
        if (textSpan && dateSpan) {
            deliveryDate = textSpan.innerText + ' ' + dateSpan.innerText;
        } else {
            deliveryDate = dateElement.innerText.replace(/\n/g, ' ').trim();
        }
    }

    let deliveryTime = '';
    if (hinhthucgiao === "Giao tận nơi") {
        let isGiaoVaoGio = document.getElementById('deliverytime').checked;
        if (isGiaoVaoGio) {
            let selectBox = document.querySelector('.choise-time');
            deliveryTime = selectBox.options[selectBox.selectedIndex].text;
        } else {
            deliveryTime = 'Giao ngay khi xong';
        }
    } else {
        deliveryTime = 'Tự đến lấy';
    }
    
    let tennguoinhan = document.querySelector("#tennguoinhan").value;
    let sdtnhan = document.querySelector("#sdtnhan").value;
    let note = document.querySelector(".note-order").value || "";

    if (tennguoinhan == "" || sdtnhan == "" || diachinhan == "") {
        toast({ title: 'Cảnh báo', message: 'Vui lòng nhập đầy đủ thông tin nhận hàng!', type: 'warning' });
        return;
    }

    let orderDetails = [];
    let tongtienHang = 0;
    
    currentUser.cart.forEach(item => {
        let sp = getProduct(item);
        if (sp) {
            tongtienHang += sp.price * item.soluong;
            orderDetails.push({
                id: item.id,
                soluong: item.soluong,
                price: sp.price,
                note: item.note
            });
        }
    });

    let finalTotal = tongtienHang + (hinhthucgiao === "Giao tận nơi" ? PHIVANCHUYEN : 0) - currentVoucherDiscount;
    if (finalTotal < 0) finalTotal = 0;
    let orderData = {
        user_phone: currentUser.phone,
        total_money: finalTotal, 
        payment_method: paymentFinal, 
        receive_address: diachinhan,
        receiver_name: tennguoinhan,
        receiver_phone: sdtnhan,
        note: note,
        ngaygiao: deliveryDate,       
        thoigiangiao: deliveryTime,
        cart: orderDetails,
        voucher_code: currentVoucherCode,
        discount_amount: currentVoucherDiscount
    };

    console.log("Đang gửi đơn hàng lên Server...", orderData);

    fetch('./api/checkout.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            let returnedOrderId = data.order_id || data.orderId; 
            
            if (phuongThucThanhToan === "VNPAY") {
                window.location.href = `./vnpay_create_payment.php?amount=${finalTotal}&order_id=${returnedOrderId}`;
            } else {
                toast({ title: 'Đặt hàng thành công', message: 'Cảm ơn bạn đã mua hàng!', type: 'success', duration: 4000 });
                currentUser.cart = [];
                localStorage.setItem('currentuser', JSON.stringify(currentUser));
                if (typeof updateAmount === "function") updateAmount();
                if (typeof syncCartToServer === "function") syncCartToServer();
                if (document.querySelector('.modal-cart.open') && typeof showCart === 'function') {
                    showCart();
                }
                setTimeout(() => {
                    window.location.href = "index.html";
                }, 2000);
            }
            
        } else {
            toast({ title: 'Lỗi', message: "Lỗi tạo đơn hàng: " + data.message, type: 'error' });
        }
    })
    .catch(err => {
        console.error("Lỗi Fetch:", err);
        toast({ title: 'Lỗi', message: "Không thể kết nối đến Server để tạo đơn hàng.", type: 'error' });
    });
}


function showProductCart() {
    let currentuser = JSON.parse(localStorage.getItem('currentuser'));
    let listOrder = document.getElementById("list-order-checkout");
    let listOrderHtml = '';
    currentuser.cart.forEach(item => {
        let product = getProduct(item);
        if (product) {
            listOrderHtml += `<div class="food-total" style="display: flex; align-items: center;">
            <div class="count">${product.soluong}x</div>
            <div class="info-food" style="flex: 1;">
                <div class="name-food">${product.title}</div>
            </div>
            <div class="delete-food-checkout" onclick="removeCartItemInCheckout(${product.id})" style="color: #dc3545; cursor: pointer; padding: 5px; font-size: 1.1rem;" title="Xóa món này">
                <i class="fa-regular fa-trash-can"></i>
            </div>
        </div>`
        }
    })
    listOrder.innerHTML = listOrderHtml;
}
function removeCartItemInCheckout(id) {
    let currentUser = JSON.parse(localStorage.getItem('currentuser'));
    if(!currentUser) return;

    let vitri = currentUser.cart.findIndex(item => item.id == id);
    if (vitri != -1) {
        currentUser.cart.splice(vitri, 1);
        localStorage.setItem('currentuser', JSON.stringify(currentUser));
        if (typeof syncCartToServer === "function") syncCartToServer();
        if (typeof updateAmount === "function") updateAmount();
        if (currentUser.cart.length === 0) {
            toast({ title: 'Thông báo', message: 'Giỏ hàng đã trống!', type: 'warning' });
            closecheckout(); 
            return;
        }
        thanhtoanpage(1);
    }
}
function showProductBuyNow(product) {
    let listOrder = document.getElementById("list-order-checkout");
    let listOrderHtml = `<div class="food-total">
        <div class="count">${product.soluong}x</div>
        <div class="info-food">
            <div class="name-food">${product.title}</div>
        </div>
    </div>`;
    listOrder.innerHTML = listOrderHtml;
}

let nutthanhtoan = document.querySelector('.thanh-toan')
let checkoutpage = document.querySelector('.checkout-page');
if (nutthanhtoan) {
    nutthanhtoan.addEventListener('click', () => {
        if (nutthanhtoan.classList.contains('disabled')) return;

        checkoutpage.classList.add('active');
        thanhtoanpage(1);
        closeCart();
        body.style.overflow = "hidden"
    })
}

function closecheckout() {
    checkoutpage.classList.remove('active');
    body.style.overflow = "auto"
}

function getProduct(item) {
    if (!productAll) return null;
    let infoProductCart = productAll.find(sp => item.id == sp.id);
    if (!infoProductCart) return null;
    let product = {
        ...infoProductCart,
        ...item
    }
    return product;
}

function updateAmount() {
    let currentuser = localStorage.getItem('currentuser') ? JSON.parse(localStorage.getItem('currentuser')) : null;
    let amount = 0;
    if(currentuser) {
        currentuser.cart.forEach(element => { amount += parseInt(element.soluong); });
    }
    if(document.querySelector('.count-product-cart'))
        document.querySelector('.count-product-cart').innerText = amount;
}

function xulyDathang(product) {
    console.log("Hàm này đã bị vô hiệu hóa. Hệ thống đang sử dụng VNPAY.");
}

let currentVoucherDiscount = 0;
let currentVoucherCode = "";

function applyVoucher() {
    let codeInput = document.getElementById('voucher-input').value.trim();
    let msgBox = document.getElementById('voucher-message');
    
    if (codeInput === "") {
        msgBox.innerHTML = '<span class="voucher-msg-error"><i class="fa-solid fa-circle-exclamation"></i> Vui lòng nhập mã giảm giá!</span>';
        msgBox.style.display = 'block';
        return;
    }

    let currentUser = JSON.parse(localStorage.getItem('currentuser'));
    let cart = currentUser ? currentUser.cart : [];
    let totalAmount = 0;
    
    cart.forEach(item => {
        let sp = getProduct(item);
        if (sp) {
            totalAmount += sp.price * item.soluong; 
        }
    });

    fetch('./api/check_voucher.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeInput, total: totalAmount }) 
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            currentVoucherDiscount = data.discount;
            currentVoucherCode = data.voucher_code;
            
            msgBox.innerHTML = `<span class="voucher-msg-success"><i class="fa-solid fa-circle-check"></i> ${data.message} (Đã giảm ${currentVoucherDiscount.toLocaleString('vi-VN')}đ)</span>`;
            msgBox.style.display = 'block';
            
            localStorage.setItem('applied_voucher', currentVoucherCode);
            localStorage.setItem('applied_discount', currentVoucherDiscount);

            updateCheckoutPriceWithVoucher();
        } else {
            currentVoucherDiscount = 0;
            currentVoucherCode = "";
            localStorage.removeItem('applied_voucher');
            localStorage.removeItem('applied_discount');

            msgBox.innerHTML = `<span class="voucher-msg-error"><i class="fa-solid fa-circle-exclamation"></i> ${data.message}</span>`;
            msgBox.style.display = 'block';
            
            updateCheckoutPriceWithVoucher();
        }
    })
    .catch(err => {
        console.error("Lỗi:", err);
        msgBox.innerHTML = '<span class="voucher-msg-error"><i class="fa-solid fa-circle-exclamation"></i> Lỗi kết nối máy chủ!</span>';
        msgBox.style.display = 'block';
    });
}

function updateCheckoutPriceWithVoucher() {
    let currentUser = JSON.parse(localStorage.getItem('currentuser'));
    let cart = currentUser ? currentUser.cart : [];
    let totalAmount = 0;
    
    cart.forEach(item => {
        let sp = getProduct(item);
        if (sp) {
            totalAmount += sp.price * item.soluong; 
        }
    });

    let shippingFee = 0;
    let giaotannoiBtn = document.getElementById('giaotannoi');
    if (giaotannoiBtn && giaotannoiBtn.classList.contains('active')) {
        shippingFee = 30000;
    }

    let finalPrice = totalAmount + shippingFee - currentVoucherDiscount;
    if (finalPrice < 0) finalPrice = 0; 
    let finalPriceEl = document.getElementById('checkout-cart-price-final');
    if (finalPriceEl) {
        finalPriceEl.innerText = vnd(finalPrice); 
    }
}