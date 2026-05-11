let productAll = [];
async function fetchProducts() {
    try {
        const response = await fetch('./api/products.php')
        if (!response.ok) throw new Error('Không thể kết nối Server');
        
        const data = await response.json();
        productAll = data.map(item => ({
            ...item,
            desc: item.description 
        }));

        showHomeProduct(productAll);
        
        updateCartTotal();
    } catch (error) {
        console.error('Lỗi tải sản phẩm:', error);
    }
}


function vnd(price) {
    price = parseInt(price); 
    return price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' }).replace("₫", "₫");
}

const body = document.querySelector("body");
let modalContainer = document.querySelectorAll('.modal');
let modalBox = document.querySelectorAll('.mdl-cnt');
let formLogSign = document.querySelector('.forms');

modalContainer.forEach(item => {
    item.addEventListener('click', closeModal);
});

modalBox.forEach(item => {
    item.addEventListener('click', function (event) {
        event.stopPropagation();
    })
});

function closeModal() {
    modalContainer.forEach(item => {
        item.classList.remove('open');
    });
    body.style.overflow = "auto";
}

function increasingNumber(e) {
    let qty = e.parentNode.querySelector('.input-qty');
    if (parseInt(qty.value) < qty.max) {
        qty.value = parseInt(qty.value) + 1;
    } else {
        qty.value = qty.max;
    }
}

function decreasingNumber(e) {
    let qty = e.parentNode.querySelector('.input-qty');
    if (qty.value > qty.min) {
        qty.value = parseInt(qty.value) - 1;
    } else {
        qty.value = qty.min;
    }
}


function detailProduct(index) {
    let modal = document.querySelector('.modal.product-detail');
    let infoProduct = productAll.find(sp => sp.id === index);
    let modalHtml = `<div class="modal-header">
    <img class="product-image" src="${infoProduct.img}" alt="">
    </div>
    <div class="modal-body">
        <h2 class="product-title">${infoProduct.title}</h2>
        <div class="product-control">
            <div class="priceBox">
                <span class="current-price">${vnd(infoProduct.price)}</span>
            </div>
            <div class="buttons_added">
                <input class="minus is-form" type="button" value="-" onclick="decreasingNumber(this)">
                <input class="input-qty" max="100" min="1" name="" type="number" value="1">
                <input class="plus is-form" type="button" value="+" onclick="increasingNumber(this)">
            </div>
        </div>
        <p class="product-description">${infoProduct.desc}</p>
    </div>
    <div class="notebox">
            <p class="notebox-title">Ghi chú</p>
            <textarea class="text-note" id="popup-detail-note" placeholder="Nhập thông tin cần lưu ý..."></textarea>
    </div>
    <div class="modal-footer">
        <div class="price-total">
            <span class="thanhtien">Thành tiền</span>
            <span class="price">${vnd(infoProduct.price)}</span>
        </div>
        <div class="modal-footer-control">
            <button class="button-dathangngay" data-product="${infoProduct.id}">Đặt hàng ngay</button>
            <button class="button-dat" id="add-cart" onclick="animationCart()"><i class="fa-light fa-basket-shopping"></i></button>
        </div>
    </div>`;
    document.querySelector('#product-detail-content').innerHTML = modalHtml;
    modal.classList.add('open');
    body.style.overflow = "hidden";
    
    let tgbtn = document.querySelectorAll('.is-form');
    let qty = document.querySelector('.product-control .input-qty');
    let priceText = document.querySelector('.price');
    tgbtn.forEach(element => {
        element.addEventListener('click', () => {
            let price = infoProduct.price * parseInt(qty.value);
            priceText.innerHTML = vnd(price);
        });
    });
    let productbtn = document.querySelector('.button-dat');
    productbtn.addEventListener('click', (e) => {
        if (localStorage.getItem('currentuser')) {
            addCart(infoProduct.id);
        } else {
            toast({ title: 'Warning', message: 'Chưa đăng nhập tài khoản !', type: 'warning', duration: 3000 });
        }
    })
    dathangngay();
}

function animationCart() {
    document.querySelector(".count-product-cart").style.animation = "slidein ease 1s"
    setTimeout(()=>{
        document.querySelector(".count-product-cart").style.animation = "none"
    },1000)
}

function addCart(index) {
    let currentuser = localStorage.getItem('currentuser') ? JSON.parse(localStorage.getItem('currentuser')) : [];
    let soluong = document.querySelector('.input-qty').value;
    let popupDetailNote = document.querySelector('#popup-detail-note').value;
    let note = popupDetailNote == "" ? "Không có ghi chú" : popupDetailNote;
    let productcart = {
        id: index,
        soluong: parseInt(soluong),
        note: note
    }
    let vitri = currentuser.cart.findIndex(item => item.id == productcart.id);
    if (vitri == -1) {
        currentuser.cart.push(productcart);
    } else {
        currentuser.cart[vitri].soluong = parseInt(currentuser.cart[vitri].soluong) + parseInt(productcart.soluong);
    }
    localStorage.setItem('currentuser', JSON.stringify(currentuser));
    syncCartToServer();
    updateAmount();
    closeModal();
    toast({ title: 'Success', message: 'Thêm thành công sản phẩm vào giỏ hàng', type: 'success', duration: 3000 });
}

function showCart() {
    if (localStorage.getItem('currentuser') != null) {
        let currentuser = JSON.parse(localStorage.getItem('currentuser'));
        if (currentuser.cart.length != 0) {
            document.querySelector('.gio-hang-trong').style.display = 'none';
            document.querySelector('button.thanh-toan').classList.remove('disabled');
            let productcarthtml = '';
            currentuser.cart.forEach(item => {
                let product = getProduct(item);
                if(product) {
                    productcarthtml += `<li class="cart-item" data-id="${product.id}">
                    <div class="cart-item-info">
                        <p class="cart-item-title">
                            ${product.title}
                        </p>
                        <span class="cart-item-price price" data-price="${product.price}">
                        ${vnd(parseInt(product.price))}
                        </span>
                    </div>
                    <p class="product-note"><i class="fa-light fa-pencil"></i><span>${product.note}</span></p>
                    <div class="cart-item-control">
                        <button class="cart-item-delete" onclick="deleteCartItem(${product.id},this)">Xóa</button>
                        <div class="buttons_added">
                            <input class="minus is-form" type="button" value="-" onclick="decreasingNumber(this)">
                            <input class="input-qty" max="100" min="1" name="" type="number" value="${product.soluong}">
                            <input class="plus is-form" type="button" value="+" onclick="increasingNumber(this)">
                        </div>
                    </div>
                </li>`
                }
            });
            document.querySelector('.cart-list').innerHTML = productcarthtml;
            updateCartTotal();
            saveAmountCart();
        } else {
            document.querySelector('.gio-hang-trong').style.display = 'flex'
        }
    }
    let modalCart = document.querySelector('.modal-cart');
    let containerCart = document.querySelector('.cart-container');
    let themmon = document.querySelector('.them-mon');
    modalCart.onclick = function () {
        closeCart();
    }
    themmon.onclick = function () {
        closeCart();
    }
    containerCart.addEventListener('click', (e) => {
        e.stopPropagation();
    })
}

function deleteCartItem(id, el) {
    let cartParent = el.parentNode.parentNode;
    cartParent.remove(); 
    
    let currentUser = JSON.parse(localStorage.getItem('currentuser'));
    
    let vitri = currentUser.cart.findIndex(item => item.id == id);
    
    if (vitri != -1) {
        currentUser.cart.splice(vitri, 1); 
        
        if (currentUser.cart.length == 0) {
            document.querySelector('.gio-hang-trong').style.display = 'flex';
            document.querySelector('button.thanh-toan').classList.add('disabled');
        }
        
        localStorage.setItem('currentuser', JSON.stringify(currentUser));
        updateCartTotal();
        updateAmount(); 
        syncCartToServer();
    }
}

function updateCartTotal() {
    document.querySelector('.text-price').innerText = vnd(getCartTotal());
}


function getCartTotal() {
    let currentUser = JSON.parse(localStorage.getItem('currentuser'));
    let tongtien = 0;
    if (currentUser != null && productAll.length > 0) {
        currentUser.cart.forEach(item => {
            let product = getProduct(item);
            if(product) {
                tongtien += (parseInt(product.soluong) * parseInt(product.price));
            }
        });
    }
    return tongtien;
}

function getProduct(item) {
    if(productAll.length === 0) return null;
    let infoProductCart = productAll.find(sp => item.id == sp.id)
    if(!infoProductCart) return null;
    let product = {
        ...infoProductCart,
        ...item
    }
    return product;
}

function getAmountCart() {
    let currentuser = localStorage.getItem('currentuser') ? JSON.parse(localStorage.getItem('currentuser')) : null;
    let amount = 0;
    if(currentuser) {
        currentuser.cart.forEach(element => {
            amount += parseInt(element.soluong);
        });
    }
    return amount;
}


function updateAmount() {
    if (localStorage.getItem('currentuser') != null) {
        let amount = getAmountCart();
        document.querySelector('.count-product-cart').innerText = amount;
    }
}


function saveAmountCart() {
    let cartAmountbtn = document.querySelectorAll(".cart-item-control .is-form");
    let listProduct = document.querySelectorAll('.cart-item');
    

    cartAmountbtn.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            let currentUser = JSON.parse(localStorage.getItem('currentuser'));
            let id = listProduct[parseInt(index / 2)].getAttribute("data-id");
            
            let productItem = currentUser.cart.find(item => item.id == id);
            
            if (productItem) {
                productItem.soluong = parseInt(listProduct[parseInt(index / 2)].querySelector(".input-qty").value);
                localStorage.setItem('currentuser', JSON.stringify(currentUser));
                updateCartTotal();
                syncCartToServer();
            }
        });
    });
}

function openCart() {
    showCart();
    document.querySelector('.modal-cart').classList.add('open');
    body.style.overflow = "hidden";
}

function closeCart() {
    document.querySelector('.modal-cart').classList.remove('open');
    body.style.overflow = "auto";
    updateAmount();
}

document.querySelector(".filter-btn").addEventListener("click",(e) => {
    e.preventDefault();
    document.querySelector(".advanced-search").classList.toggle("open");
    document.getElementById("home-service").scrollIntoView();
})

document.querySelector(".form-search-input").addEventListener("click",(e) => {
    e.preventDefault();
    document.getElementById("home-service").scrollIntoView();
})
document.querySelector(".form-search-input").addEventListener("click", (e) => {
    e.preventDefault();
    let homeTitle = document.getElementById("home-title");
    if (homeTitle) {
        homeTitle.scrollIntoView({ behavior: 'smooth' });
    }
});
function closeSearchAdvanced() {
    document.querySelector(".advanced-search").classList.toggle("open");
}

function openSearchMb() {
    document.querySelector(".header-middle-left").style.display = "none";
    document.querySelector(".header-middle-center").style.display = "block";
    document.querySelector(".header-middle-right-item.close").style.display = "block";
    let liItem = document.querySelectorAll(".header-middle-right-item.open");
    for(let i = 0; i < liItem.length; i++) {
        liItem[i].style.setProperty("display", "none", "important")
    }
}

function closeSearchMb() {
    document.querySelector(".header-middle-left").style.display = "block";
    document.querySelector(".header-middle-center").style.display = "none";
    document.querySelector(".header-middle-right-item.close").style.display = "none";
    let liItem = document.querySelectorAll(".header-middle-right-item.open");
    for(let i = 0; i < liItem.length; i++) {
        liItem[i].style.setProperty("display", "block", "important")
    }
}


let signup = document.querySelector('.signup-link');
let login = document.querySelector('.login-link');
let container = document.querySelector('.signup-login .modal-container');
login.addEventListener('click', () => {
    container.classList.add('active');
})

signup.addEventListener('click', () => {
    container.classList.remove('active');
})

let signupbtn = document.getElementById('signup');
let loginbtn = document.getElementById('login');
let formsg = document.querySelector('.modal.signup-login')
signupbtn.addEventListener('click', () => {
    formsg.classList.add('open');
    container.classList.remove('active');
    body.style.overflow = "hidden";
})

loginbtn.addEventListener('click', () => {
    document.querySelector('.form-message-check-login').innerHTML = '';
    formsg.classList.add('open');
    container.classList.add('active');
    body.style.overflow = "hidden";
})

let signupButton = document.getElementById('signup-button');
let loginButton = document.getElementById('login-button');

if(signupButton) {
    signupButton.addEventListener('click', (event) => {
        event.preventDefault();
        
        let usernameUser = document.getElementById('username-signup').value.trim(); 
        
        let fullNameUser = document.getElementById('fullname').value;
        let phoneUser = document.getElementById('phone').value;
        let passwordUser = document.getElementById('password').value;
        let passwordConfirmation = document.getElementById('password_confirmation').value;
        let checkSignup = document.getElementById('checkbox-signup').checked;

        let isValid = true;
        if (usernameUser.length < 3) {
            let msgUser = document.querySelector('.form-message-username');
            if(msgUser) msgUser.innerHTML = 'Tên tài khoản phải > 3 kí tự';
            else alert('Tên tài khoản phải > 3 kí tự'); 
            isValid = false;
        } else {
            let msgUser = document.querySelector('.form-message-username');
            if(msgUser) msgUser.innerHTML = '';
        }

        if (fullNameUser.length < 3) {
            document.querySelector('.form-message-name').innerHTML = 'Vui lòng nhập họ tên > 3 kí tự';
            isValid = false;
        } else document.querySelector('.form-message-name').innerHTML = '';

        if (phoneUser.length != 10) {
            document.querySelector('.form-message-phone').innerHTML = 'Vui lòng nhập SĐT 10 số';
            isValid = false;
        } else document.querySelector('.form-message-phone').innerHTML = '';

        if (passwordUser.length < 6) {
            document.querySelector('.form-message-password').innerHTML = 'Mật khẩu > 6 kí tự';
            isValid = false;
        } else document.querySelector('.form-message-password').innerHTML = '';

        if (passwordConfirmation !== passwordUser) {
            document.querySelector('.form-message-password-confi').innerHTML = 'Mật khẩu không khớp';
            isValid = false;
        } else document.querySelector('.form-message-password-confi').innerHTML = '';

        if (!checkSignup) {
            document.querySelector('.form-message-checkbox').innerHTML = 'Vui lòng check đăng ký';
            isValid = false;
        } else document.querySelector('.form-message-checkbox').innerHTML = '';

        if (isValid) {
            fetch('./api/signup.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: usernameUser, // <-- QUAN TRỌNG
                    fullname: fullNameUser,
                    phone: phoneUser,
                    password: passwordUser
                })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    toast({ title: 'Thành công', message: 'Tạo tài khoản thành công!', type: 'success' });
                    if(container) container.classList.add('active'); 
                } else {
                    toast({ title: 'Thất bại', message: data.message, type: 'error' });
                }
            })
            .catch(err => {
                console.error(err);
                toast({ title: 'Lỗi', message: 'Lỗi kết nối Server', type: 'error' });
            });
        }
    });
}

if(loginButton) {
    loginButton.addEventListener('click', (event) => {
        event.preventDefault();
        
        let usernameLog = document.getElementById('username-login').value.trim(); 
        let passlog = document.getElementById('password-login').value;

        if (usernameLog == '' || passlog == '') {
            document.querySelector('.form-message-check-login').innerHTML = 'Vui lòng nhập đầy đủ thông tin';
            return;
        }

        fetch('./api/login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                username: usernameLog,
                password: passlog 
            })
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                let user = data.user;
                if (user.cart && user.cart != "null" && user.cart != "") {
                    try { user.cart = JSON.parse(user.cart); } catch (e) { user.cart = []; }
                } else {
                    user.cart = []; 
                }

                localStorage.setItem('currentuser', JSON.stringify(user));
                
                toast({ title: 'Thành công', message: 'Chào mừng ' + user.fullname, type: 'success' });
                closeModal();
                kiemtradangnhap();
                updateAmount();
            } else {
                document.querySelector('.form-message-check-login').innerHTML = data.message;
                toast({ title: 'Thất bại', message: data.message, type: 'error' });
            }
        })
        .catch(err => {
            console.error(err);
            toast({ title: 'Lỗi', message: 'Không thể kết nối Server', type: 'error' });
        });
    });
}
function kiemtradangnhap() {
    let currentUser = localStorage.getItem('currentuser');
    
    // Phải kiểm tra có dữ liệu đăng nhập chưa rồi mới chạy code
    if (currentUser != null) {
        let user = JSON.parse(currentUser);
        console.log("CHI TIẾT USER:", JSON.stringify(user, null, 2)); 
        document.querySelector('.auth-container').innerHTML = `
            <span class="text-dndk">Tài khoản</span>
            <span class="text-tk">${user.fullname} <i class="fa-sharp fa-solid fa-caret-down"></i></span>`;
            
        let adminHtml = "";
        let isAdmin = false;
        
        // CHỖ ĐÃ SỬA: Kiểm tra quyền Admin (1) hoặc Shipper (2) ở đúng vị trí
        if (user.userType == 1 || user.user_type == 1 || user.role == 1 || user.userType == 2 || user.user_type == 2) {
            isAdmin = true;
        }
        
        let nameCheck = (user.username || user.user_name || "").toLowerCase();
        if (nameCheck.includes("admin")) isAdmin = true;

        if (isAdmin) {
            adminHtml = `<li>
                            <a href="./admin.html">
                                <i class="fa-solid fa-gauge-high"></i> Quản lý cửa hàng
                            </a>
                         </li>`;
        }

        document.querySelector('.header-middle-right-menu').innerHTML = `
            <li><a href="javascript:;" onclick="myAccount()"><i class="fa-light fa-circle-user"></i> Tài khoản của tôi</a></li>
            ${adminHtml}
            <li><a href="javascript:;" onclick="orderHistory()"><i class="fa-regular fa-bags-shopping"></i> Đơn hàng đã mua</a></li>
            <li class="border"><a id="logout" href="javascript:;"><i class="fa-light fa-right-from-bracket"></i> Thoát tài khoản</a></li>
        `;

        document.querySelector('#logout').addEventListener('click', logOut);
    }
}

function logOut() {
    localStorage.removeItem('currentuser');
    window.location = "index.html";
}

function checkAdmin() {
    let user = JSON.parse(localStorage.getItem('currentuser'));
    if(user && user.userType == 1) {
        let node = document.createElement(`li`);
        node.innerHTML = `<a href="./admin.html"><i class="fa-light fa-gear"></i> Quản lý cửa hàng</a>`
        document.querySelector('.header-middle-right-menu').prepend(node);
    } 
}

function myAccount() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.getElementById('trangchu').classList.add('hide');
    document.getElementById('order-history').classList.remove('open');
    document.getElementById('account-user').classList.add('open');
    userInfo();
}
function orderHistory() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.getElementById('account-user').classList.remove('open');
    document.getElementById('trangchu').classList.add('hide');
    document.getElementById('order-history').classList.add('open');
    renderOrderProduct();
}

function emailIsValid(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function userInfo() {
    let user = JSON.parse(localStorage.getItem('currentuser'));
    document.getElementById('infoname').value = user.fullname;
    document.getElementById('infophone').value = user.phone;
    document.getElementById('infoemail').value = user.email || '';
    document.getElementById('infoaddress').value = user.address || '';
}
function changeInformation() {
    let currentUser = JSON.parse(localStorage.getItem('currentuser'));
    let infoname = document.getElementById('infoname');
    let infophone = document.getElementById('infophone'); 
    let infoemail = document.getElementById('infoemail');
    let infoaddress = document.getElementById('infoaddress');

    if (infoname.value.trim() == "" || infophone.value.trim() == "") {
        toast({ title: 'Lỗi', message: 'Họ tên và SĐT không được để trống!', type: 'error' });
        return;
    }

    if (infophone.value.length != 10) {
        toast({ title: 'Lỗi', message: 'Số điện thoại phải có 10 số!', type: 'error' });
        return;
    }

    if (infoemail.value.length > 0 && !emailIsValid(infoemail.value)) {
        document.querySelector('.inforemail-error').innerHTML = 'Email không hợp lệ!';
        return;
    } else {
        document.querySelector('.inforemail-error').innerHTML = '';
    }
    fetch('./api/update_info.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            id: currentUser.id, 
            fullname: infoname.value,
            phone: infophone.value,
            email: infoemail.value,
            address: infoaddress.value
        })
    })
    .then(res => res.json())
    .then(data => {
        if(data.success) {
            currentUser.fullname = infoname.value;
            currentUser.phone = infophone.value;
            currentUser.email = infoemail.value;
            currentUser.address = infoaddress.value;
            
            localStorage.setItem('currentuser', JSON.stringify(currentUser));
            kiemtradangnhap();
            
            toast({ title: 'Thành công', message: 'Cập nhật thông tin thành công!', type: 'success', duration: 3000 });
        } else {
            toast({ title: 'Thất bại', message: data.message, type: 'error' });
        }
    })
    .catch(err => {
        console.error(err);
        toast({ title: 'Lỗi', message: 'Lỗi kết nối Server', type: 'error' });
    });
}
function changePassword() {
    let currentUser = JSON.parse(localStorage.getItem('currentuser'));
    let oldPass = document.getElementById("pass-cur").value;
    let newPass = document.getElementById("pass-new").value;
    let confirmPass = document.getElementById("pass-confirm").value;

    if (oldPass == "" || newPass == "" || confirmPass == "") {
        toast({ title: 'Cảnh báo', message: 'Vui lòng nhập đầy đủ thông tin!', type: 'warning' });
        return;
    }

    if (newPass.length < 6) {
        toast({ title: 'Cảnh báo', message: 'Mật khẩu mới phải từ 6 ký tự!', type: 'warning' });
        return;
    }

    if (newPass !== confirmPass) {
        toast({ title: 'Lỗi', message: 'Xác nhận mật khẩu không khớp!', type: 'error' });
        return;
    }

    if (oldPass === newPass) {
        toast({ title: 'Cảnh báo', message: 'Mật khẩu mới không được trùng mật khẩu cũ!', type: 'warning' });
        return;
    }

    fetch('./api/change_password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            phone: currentUser.phone,
            old_pass: oldPass,
            new_pass: newPass
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            toast({ title: 'Thành công', message: 'Đổi mật khẩu thành công! Vui lòng đăng nhập lại.', type: 'success' });
            document.getElementById("pass-cur").value = "";
            document.getElementById("pass-new").value = "";
            document.getElementById("pass-confirm").value = "";
            setTimeout(() => {
                logOut();
            }, 2000);
        } else {
            toast({ title: 'Thất bại', message: data.message, type: 'error' });
        }
    })
    .catch(err => {
        console.error(err);
        toast({ title: 'Lỗi', message: 'Không kết nối được Server', type: 'error' });
    });
}

function getProductInfo(id) {
    return productAll.find(item => item.id == id);
}

let orderHistoryData = []; 

function renderOrderProduct() {
    let currentUser = localStorage.getItem('currentuser') ? JSON.parse(localStorage.getItem('currentuser')) : null;
    let table = document.querySelector(".order-history-section");
    
    if(!currentUser) {
        table.innerHTML = '<div class="no-result">Vui lòng đăng nhập để xem lịch sử đơn hàng.</div>';
        return;
    }

    fetch(`./api/order_history.php?phone=${currentUser.phone}&t=${new Date().getTime()}`)
        .then(res => res.json())
        .then(data => {
            orderHistoryData = data; 
            
            let html = '';
            if(data.length === 0) {
                html = '<div class="no-result">Bạn chưa có đơn hàng nào!</div>';
            } else {
                html = `
                <div class="table-responsive">
                    <table class="order-history-table">
                        <thead>
                            <tr>
                                <th>Mã đơn</th>
                                <th>Ngày đặt</th>
                                <th>Tổng tiền</th>
                                <th>Trạng thái</th>
                                <th>Chi tiết</th>
                            </tr>
                        </thead>
                        <tbody>`;
                
                data.forEach(order => {
                    let rawDate = order.thoigiandat || order.order_date || order.created_at;
                    let dateDisplay = "Không xác định";
                    if(rawDate) {
                        dateDisplay = new Date(rawDate).toLocaleDateString('vi-VN');
                    }
                    let rawMoney = order.tongtien || order.total_money || 0;
                    
                    let statusVal = parseInt((order.trangthai !== undefined) ? order.trangthai : order.status);
    
                    let hinhThucGiao = order.payment_method || order.hinhthuc || "";
                    let isGiaoTanNoi = hinhThucGiao.toLowerCase().includes("tận nơi");

                    let statusText = "";
                    let btnHuy = ""; 

                    if (statusVal === 0) {
                        statusText = '<span class="status-pending" style="color:#ff9800; font-weight:bold">Chờ xử lý</span>';
                        btnHuy = `<button class="btn-cancel-order" onclick="cancelOrder(${order.id})" style="background:#dc3545; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer; margin-left: 5px;"><i class="fa-solid fa-trash-can"></i> Hủy</button>`;
                    } else if (statusVal === 1) {
                        let text = isGiaoTanNoi ? "Đang giao" : "Chờ đến lấy";
                        statusText = `<span class="status-shipping" style="color:#2f86eb; font-weight:bold">${text}</span>`;
                    } else if (statusVal === 2) {
                        let text = isGiaoTanNoi ? "Đã giao" : "Đã nhận hàng";
                        statusText = `<span class="status-completed" style="color:#28a745; font-weight:bold">${text}</span>`;
                    } else if (statusVal === 3) {
                        statusText = `<span class="status-failed" style="color:#dc3545; font-weight:bold">Hoàn hàng</span>`;
                    }
                    
                    html += `
                        <tr>
                            <td>#${order.id}</td>
                            <td>${dateDisplay}</td>
                            <td>${vnd(parseInt(rawMoney))}</td>
                            <td>${statusText}</td>
                            <td>
                                <button class="btn-view-order" onclick="viewOrderDetail(${order.id})" 
                                style="background:#B5292F; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">
                                    Xem
                                </button>
                                ${btnHuy} </td>
                        </tr>`;
                });

                html += `</tbody></table></div>`;
            }
            table.innerHTML = html;
        })
        .catch(err => {
            console.error(err);
            table.innerHTML = '<div class="no-result">Lỗi kết nối Server!</div>';
        });
}

function viewOrderDetail(orderId) {
    let order = orderHistoryData.find(item => item.id == orderId);
    if (!order) {
        console.error("Không tìm thấy đơn hàng #" + orderId);
        return;
    }

    let products = order.details || [];
    if (products.length === 0 && order.cart) {
        try { products = JSON.parse(order.cart); } catch (e) {}
    }

    let listProductHtml = '';
    if (!products || products.length === 0) {
        listProductHtml = '<div style="padding:15px; text-align:center; color:#888;">Không có thông tin món ăn</div>';
    } else {
        products.forEach(item => {
            let img = item.img || item.hinhanh || './assets/img/no-image.png';
            let title = item.title || item.tenmon || item.name || 'Món ăn không tồn tại';
            let price = parseInt(item.price || item.gia || 0);
            let qty = parseInt(item.soluong || item.quantity || 1);
            let note = (item.note && item.note !== "Không có ghi chú") ? `<i class="fa-light fa-pencil"></i> ${item.note}` : '';

            listProductHtml += `
                <div class="item-cart-modal">
                    <img src="${img}" class="item-cart-img" alt="">
                    <div class="item-cart-info">
                        <div class="item-cart-title">${title}</div>
                        <div class="item-cart-note">${note}</div>
                        <div class="item-cart-qty">SL: <strong>x${qty}</strong></div>
                    </div>
                    <div class="item-cart-price">${vnd(price * qty)}</div>
                </div>
            `;
        });
    }

    function getSafeValue(obj, keys, defaultVal) {
        for (let key of keys) {
            let val = obj[key];
            if (val && val !== "undefined" && val !== "null" && val.toString().trim() !== "") {
                return val;
            }
        }
        return defaultVal;
    }

    let orderDate = getSafeValue(order, ['order_date', 'thoigiandat', 'created_at'], new Date().toISOString());
    let receiverName = getSafeValue(order, ['receiver_name', 'tenguoinhan', 'fullname', 'khachhang'], "Khách hàng");
    let receiverPhone = getSafeValue(order, ['receiver_phone', 'sdtnhan', 'phone', 'sdt'], "Chưa cập nhật");
    let receiverAddress = getSafeValue(order, ['receive_address', 'diachinhan', 'address', 'diachi'], "Nhận tại cửa hàng");
    let paymentMethod = getSafeValue(order, ['payment_method', 'hinhthuc'], 'Giao hàng tận nơi');
    let totalMoney = getSafeValue(order, ['total_money', 'tongtien'], 0);
    
    let deliveryDate = getSafeValue(order, ['delivery_date', 'ngaygiao'], 'Chưa cập nhật');
    let deliveryTime = getSafeValue(order, ['delivery_time', 'thoigiangiao'], 'Giao ngay khi xong');

    let statusVal = parseInt((order.status !== undefined) ? order.status : order.trangthai);
    let isGiaoTanNoi = paymentMethod.toLowerCase().includes("tận nơi");
    
    let statusHtml = "";
    if (statusVal === 0) {
        statusHtml = '<span style="color:#ff9800; font-weight:bold"><i class="fa-solid fa-hourglass-half"></i> Đang chờ xử lý</span>';
    } else if (statusVal === 1) {
        let text = isGiaoTanNoi ? "Đang giao hàng" : "Chờ khách đến lấy";
        let icon = isGiaoTanNoi ? "fa-truck" : "fa-store";
        statusHtml = `<span style="color:#2f86eb; font-weight:bold"><i class="fa-solid ${icon}"></i> ${text}</span>`;
    } else if (statusVal === 2) {
        let text = isGiaoTanNoi ? "Đã giao thành công" : "Khách đã nhận hàng";
        statusHtml = `<span style="color:#28a745; font-weight:bold"><i class="fa-solid fa-check-double"></i> ${text}</span>`;
    } else if (statusVal === 3) {
        statusHtml = `<span style="color:#dc3545; font-weight:bold"><i class="fa-solid fa-box-open"></i> Giao thất bại (Hoàn hàng)</span>`;
    }

    let extraInfoHtml = `
        <div class="info-group">
            <div class="info-label"><i class="fa-regular fa-calendar-check"></i> Ngày nhận hàng</div>
            <div class="info-content">${deliveryDate}</div>
        </div>
    `;

    if (isGiaoTanNoi) {
        extraInfoHtml += `
            <div class="info-group">
                <div class="info-label"><i class="fa-regular fa-clock"></i> Thời gian giao hàng</div>
                <div class="info-content">${deliveryTime}</div>
            </div>
        `;
    }

    let modalHtml = `
        <div class="modal-detail-wrapper">
            <div class="modal-col-left">
                <h4 style="margin-bottom:15px; font-weight:bold; border-bottom:1px solid #eee; padding-bottom:10px;">Danh sách món ăn</h4>
                <div class="order-items-list">
                    ${listProductHtml}
                </div>
                <div class="modal-total-payment">
                    Tổng tiền: ${vnd(parseInt(totalMoney))}
                </div>
            </div>

            <div class="modal-col-right">
                <h4 style="margin-bottom:15px; font-weight:bold; border-bottom:1px solid #eee; padding-bottom:10px;">Thông tin nhận hàng</h4>
                
                <div class="info-group">
                    <div class="info-label"><i class="fa-regular fa-calendar"></i> Ngày đặt</div>
                    <div class="info-content">${new Date(orderDate).toLocaleDateString('vi-VN')}</div>
                </div>

                <div class="info-group">
                    <div class="info-label"><i class="fa-regular fa-user"></i> Người nhận</div>
                    <div class="info-content">${receiverName}</div>
                </div>

                <div class="info-group">
                    <div class="info-label"><i class="fa-regular fa-phone"></i> Số điện thoại</div>
                    <div class="info-content">${receiverPhone}</div>
                </div>

                <div class="info-group">
                    <div class="info-label"><i class="fa-solid fa-truck-fast"></i> Hình thức giao nhận</div>
                    <div class="info-content" style="color: #2f86eb; font-weight: 500;">${paymentMethod}</div>
                </div>

                ${extraInfoHtml}

                <div class="info-group">
                    <div class="info-label"><i class="fa-regular fa-location-dot"></i> Địa chỉ nhận hàng</div>
                    <div class="info-content" style="background: #fff6ed; border-color: #ffe0b2;">
                        ${receiverAddress}
                    </div>
                </div>

                <div class="info-group">
                    <div class="info-label"><i class="fa-regular fa-file-invoice"></i> Trạng thái</div>
                    <div class="info-content">
                        ${statusHtml}
                    </div>
                </div>
            </div>
        </div>
    `;

    let modalContent = document.querySelector('.detail-order-content');
    let modal = document.querySelector('.modal.detail-order');
    let modalTitle = document.querySelector('.modal.detail-order .modal-container-title');

    if (modalContent && modal) {
        if(modalTitle) modalTitle.innerText = "CHI TIẾT ĐƠN HÀNG #" + order.id;
        modalContent.innerHTML = modalHtml;
        modal.classList.add('open');
        document.body.style.overflow = "hidden";
    }
}

function formatDate(date) {
    let fm = new Date(date);
    let yyyy = fm.getFullYear();
    let mm = fm.getMonth() + 1;
    let dd = fm.getDate();
    if (dd < 10) dd = '0' + dd;
    if (mm < 10) mm = '0' + mm;
    return dd + '/' + mm + '/' + yyyy;
}

window.onscroll = () => {
    let backtopTop = document.querySelector(".back-to-top")
    if (document.documentElement.scrollTop > 100) {
        backtopTop.classList.add("active");
    } else {
        backtopTop.classList.remove("active");
    }
}

const headerNav = document.querySelector(".header-bottom");
let lastScrollY = window.scrollY;

window.addEventListener("scroll", () => {
    if(lastScrollY < window.scrollY) {
        headerNav.classList.add("hide")
    } else {
        headerNav.classList.remove("hide")
    }
    lastScrollY = window.scrollY;
})

function renderProducts(showProduct) {
    let productHtml = '';
    if (showProduct.length == 0) {
        document.getElementById("home-title").style.display = "none";
        productHtml = `<div class="no-result">Không tìm thấy kết quả</div>`;
    } else {
        document.getElementById("home-title").style.display = "block";
        showProduct.forEach((product) => {
            let btnMuaHtml = "";
            if (product.status == 1) {
                btnMuaHtml = `<button onclick="themVaoGioNgay(${product.id})" class="card-button order-item"><i class="fa-regular fa-cart-shopping-fast"></i> Đặt món</button>`;
            } else {
                btnMuaHtml = `<button onclick="alert('Rất tiếc, món này đã tạm hết hàng. Bếp trưởng Phương Food hẹn bạn dịp khác nhé!');" class="card-button order-item disabled-btn" style="background-color: #95a5a6; cursor: not-allowed; color: white; border: none;"><i class="fa-regular fa-cart-shopping-fast"></i> Hết hàng</button>`;
            }

            productHtml += `<div class="col-product reveal">
            <article class="card-product" >
                <div class="card-header">
                    <div class="card-image-link" onclick="detailProduct(${product.id})" style="cursor: pointer;">
                        <img class="card-image" src="${product.img}" alt="${product.title}">
                    </div>
                </div>
                <div class="food-info">
                    <div class="card-content">
                        <div class="card-title">
                            <div class="card-title-link" onclick="detailProduct(${product.id})" style="cursor: pointer;">${product.title}</div>
                        </div>
                    </div>
                    <div class="card-footer">
                        <div class="product-price">
                            <span class="current-price">${vnd(product.price)}</span>
                        </div>
                    <div class="product-buy">
                        ${btnMuaHtml} </div> 
                </div>
                </div>
            </article>
        </div>`;
        });
    }
    document.getElementById('home-products').innerHTML = productHtml;
    setTimeout(reveal, 100);
}

function searchProducts(mode = null) {
    let valeSearchInput = document.querySelector('.form-search-input').value;
    let valueCategory = document.getElementById("advanced-search-category-select").value;
    let minPrice = document.getElementById("min-price").value;
    let maxPrice = document.getElementById("max-price").value;
    let result = (valueCategory == "Tất cả") ? productAll : productAll.filter((item) => {
        return item.category == valueCategory;
    });
    if (valeSearchInput != "") {
        result = result.filter(item => {
            return item.title.toString().toUpperCase().includes(valeSearchInput.toString().toUpperCase());
        });
    }
    if (minPrice != "" && maxPrice != "") {
        let min = parseInt(minPrice);
        let max = parseInt(maxPrice);
        if (min > max) {
            console.log("Giá tối thiểu đang lớn hơn giá tối đa");
        } else {
            result = result.filter((item) => parseInt(item.price) >= min && parseInt(item.price) <= max);
        }
    }
    if (mode === 0) { 
        result = productAll;
        document.querySelector('.form-search-input').value = "";
        document.getElementById("advanced-search-category-select").value = "Tất cả";
        document.getElementById("min-price").value = "";
        document.getElementById("max-price").value = "";
    } else if (mode === 1) { 
        result.sort((a, b) => a.price - b.price);
    } else if (mode === 2) { 
        result.sort((a, b) => b.price - a.price);
    }
    let homeTitle = document.getElementById("home-title");
    if (homeTitle && mode !== null) {
        homeTitle.scrollIntoView({ behavior: 'smooth' });
    }
    showHomeProduct(result);
}

let perPage = 16;
let currentPage = 1;

function displayList(productAll, perPage, currentPage) {
    let start = (currentPage - 1) * perPage;
    let end = (currentPage - 1) * perPage + perPage;
    let productShow = productAll.slice(start, end);
    renderProducts(productShow);
}

function showHomeProduct(products) {
    let productActive = products; 
    displayList(productActive, perPage, currentPage);
    setupPagination(productActive, perPage, currentPage);
}

function setupPagination(productAll, perPage) {
    document.querySelector('.page-nav-list').innerHTML = '';
    let page_count = Math.ceil(productAll.length / perPage);
    for (let i = 1; i <= page_count; i++) {
        let li = paginationChange(i, productAll, currentPage);
        document.querySelector('.page-nav-list').appendChild(li);
    }
}

function paginationChange(page, productAll, currentPage) {
    let node = document.createElement(`li`);
    node.classList.add('page-nav-item');
    node.innerHTML = `<a href="javascript:;">${page}</a>`;
    if (currentPage == page) node.classList.add('active');
    node.addEventListener('click', function () {
        currentPage = page;
        displayList(productAll, perPage, currentPage);
        let t = document.querySelectorAll('.page-nav-item.active');
        for (let i = 0; i < t.length; i++) {
            t[i].classList.remove('active');
        }
        node.classList.add('active');
        document.getElementById("home-service").scrollIntoView();
    })
    return node;
}

function showCategory(category) {
    document.getElementById('trangchu').classList.remove('hide');
    document.getElementById('account-user').classList.remove('open');
    document.getElementById('order-history').classList.remove('open');
    let productSearch = productAll.filter(value => {
        return value.category.toString().toUpperCase().includes(category.toUpperCase());
    })
    let currentPageSeach = 1;
    displayList(productSearch, perPage, currentPageSeach);
    setupPagination(productSearch, perPage, currentPageSeach);
    document.getElementById("home-title").scrollIntoView();
}

window.onload = function() {
    fetchProducts();     
    kiemtradangnhap();   
    updateAmount();      
}
function themVaoGioNgay(id) {
    let currentuser = localStorage.getItem('currentuser') ? JSON.parse(localStorage.getItem('currentuser')) : null;
    if (!currentuser) {
        toast({ title: 'Warning', message: 'Chưa đăng nhập tài khoản !', type: 'warning', duration: 3000 });
        return;
    }
    let product = productAll.find(item => item.id == id);
    
    if(!product) {
        toast({ title: 'Lỗi', message: 'Không tìm thấy sản phẩm', type: 'error' });
        return;
    }
    if (product.status == 0) {
        toast({ title: 'Rất tiếc', message: 'Món này đã tạm hết hàng!', type: 'warning' });
        return;
    }
    let productcart = {
        id: id,
        soluong: 1, 
        note: "Không có ghi chú"
    };

    let vitri = currentuser.cart.findIndex(item => item.id == productcart.id);
    
    if (vitri == -1) {
        currentuser.cart.push(productcart);
    } else {
        currentuser.cart[vitri].soluong = parseInt(currentuser.cart[vitri].soluong) + 1;
    }

    localStorage.setItem('currentuser', JSON.stringify(currentuser));
    updateAmount();
    syncCartToServer();
    animationCart();
    //toast({ title: 'Success', message: 'Đã thêm ' + product.title + ' vào giỏ!', type: 'success', duration: 3000 });
}
function syncCartToServer() {
    let currentUser = localStorage.getItem('currentuser');
    if (currentUser) {
        let user = JSON.parse(currentUser);
        fetch('./api/update_cart.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                phone: user.phone,
                cart: user.cart 
            })
        })
        .then(res => res.json())
        .then(data => {
            if(!data.success) console.error('Lỗi lưu giỏ hàng:', data.message);
        })
        .catch(err => console.error('Lỗi mạng:', err));
    }
}
let currentImageBase64 = null;

function uploadImage(input) {
    if (input.files && input.files[0]) {
        var reader = new FileReader();
        reader.onload = function (e) {
            currentImageBase64 = e.target.result;
            let imgPreview = document.querySelector(".upload-image-preview");
            if(imgPreview) imgPreview.src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}
function detailProduct(index) {
    let modal = document.querySelector('.modal.product-detail');
    let infoProduct = productAll.find(sp => sp.id == index);
    if (!infoProduct) return;
    let modalHtml = `
    <div class="modal-header">
        <img class="product-image" src="${infoProduct.img}" alt="" style="width: 100%; max-height: 300px; object-fit: cover;">
    </div>
    <div class="modal-body">
        <h2 class="product-title">${infoProduct.title}</h2>
        <div class="product-control">
            <div class="priceBox">
                <span class="current-price">${vnd(infoProduct.price)}</span>
            </div>
            <div class="buttons_added">
                <input class="minus is-form" type="button" value="-" onclick="decreasingNumber(this)">
                <input class="input-qty" max="100" min="1" name="" type="number" value="1">
                <input class="plus is-form" type="button" value="+" onclick="increasingNumber(this)">
            </div>
        </div>
        <p class="product-description">${infoProduct.desc ? infoProduct.desc : 'Món ngon mỗi ngày.'}</p>
    </div>
    <div class="notebox">
            <p class="notebox-title">Ghi chú</p>
            <textarea class="text-note" id="popup-detail-note" placeholder="Nhập thông tin cần lưu ý..."></textarea>
    </div>
    <div class="modal-footer">
        <div class="price-total">
            <span class="thanhtien">Thành tiền</span>
            <span class="price">${vnd(infoProduct.price)}</span>
        </div>
        <div class="modal-footer-control">
            ${
                infoProduct.status == 1 ? 
                `<button class="button-dathangngay">Đặt hàng ngay</button>
                 <button class="button-dat" id="add-cart"><i class="fa-light fa-basket-shopping"></i></button>` :
                `<button class="button-dathangngay disabled-btn" style="background-color: #95a5a6; cursor: not-allowed; width: 100%; border: none; color: white;" onclick="alert('Món này hiện đang tạm hết nguyên liệu!');">Tạm hết hàng</button>`
            }
        </div>
    </div>`;

    document.querySelector('#product-detail-content').innerHTML = modalHtml;
    modal.classList.add('open');
    document.body.style.overflow = "hidden";
    let tgbtn = document.querySelectorAll('.is-form');
    let qtyInput = document.querySelector('.product-control .input-qty');
    let priceText = document.querySelector('.price');
    tgbtn.forEach(element => {
        element.addEventListener('click', () => {
            let price = infoProduct.price * parseInt(qtyInput.value);
            priceText.innerHTML = vnd(price);
        });
    });

    let btnAddCart = document.querySelector('.button-dat');
    if (btnAddCart) { 
        btnAddCart.addEventListener('click', (e) => {
            if (localStorage.getItem('currentuser')) {
                addCart(infoProduct.id); 
            } else {
                toast({ title: 'Warning', message: 'Chưa đăng nhập!', type: 'warning' });
            }
        });
    }

    let btnBuyNow = document.querySelector('.button-dathangngay:not(.disabled-btn)');
    if (btnBuyNow) { 
        btnBuyNow.addEventListener('click', function() {
        let currentuser = localStorage.getItem('currentuser') ? JSON.parse(localStorage.getItem('currentuser')) : null;
        if (!currentuser) {
            toast({ title: 'Cảnh báo', message: 'Vui lòng đăng nhập để mua hàng!', type: 'warning' });
            return;
        }
        let qty = parseInt(qtyInput.value);
        let note = document.getElementById('popup-detail-note').value || "Không có ghi chú";

        let productcart = { id: infoProduct.id, soluong: qty, note: note };
        let vitri = currentuser.cart.findIndex(item => item.id == productcart.id);
        
        if (vitri == -1) {
            currentuser.cart.push(productcart);
        } else {
            currentuser.cart[vitri].soluong = parseInt(currentuser.cart[vitri].soluong) + qty;
        }

        localStorage.setItem('currentuser', JSON.stringify(currentuser));
        updateAmount();
        syncCartToServer();
        closeModal();
        let checkoutPage = document.querySelector('.checkout-page');
        if(checkoutPage) {
            checkoutPage.classList.add('active');
            document.body.style.overflow = "hidden";
            if(typeof thanhtoanpage === "function") {
                thanhtoanpage(1);
            }
        }
    });
}
}
function startBannerSlide() {
    const slides = document.querySelectorAll('.home-slider .slide-img');
    if (slides.length === 0) return;

    let current = 0;
    
    setInterval(() => {
        slides[current].classList.remove('active');
        current = (current + 1) % slides.length;
        slides[current].classList.add('active');
    }, 4000); 
}
window.addEventListener('DOMContentLoaded', startBannerSlide);
function subscribeNewsletter() {
    let email = document.getElementById("newsletter-email").value;
    if(!email) return;

    fetch('./api/subscribe.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ email: email })
    })
    .then(res => res.json())
    .then(data => {
        if(data.success) {
            toast({ title: 'Thành công', message: 'Cảm ơn bạn đã đăng ký!', type: 'success' });
            document.getElementById("newsletter-email").value = "";
        } else {
            toast({ title: 'Lỗi', message: data.message, type: 'error' });
        }
    })
    .catch(err => toast({ title: 'Lỗi', message: 'Không thể kết nối máy chủ', type: 'error' }));
}
function reveal() {
    const reveals = document.querySelectorAll(".reveal");
    const windowHeight = window.innerHeight;
    const elementVisible = 100;

    reveals.forEach((element) => {
        const elementTop = element.getBoundingClientRect().top;
        const elementBottom = element.getBoundingClientRect().bottom;
        if (elementTop < windowHeight - elementVisible && elementBottom > 0) {
            const parent = element.parentElement;
            const indexInRow = Array.from(parent.children).indexOf(element);
            element.style.transitionDelay = (indexInRow % 4) * 0.1 + "s"; 
            
            element.classList.add("active");
        } 
        else {
            element.classList.remove("active");
            element.style.transitionDelay = "0s"; 
        }
    });
}
window.addEventListener("scroll", reveal);
window.addEventListener("load", reveal);
function cancelOrder(orderId) {
    if (confirm("Bạn có chắc chắn muốn hủy đơn hàng #" + orderId + " không? Hành động này không thể hoàn tác!")) {
        fetch('./api/delete_order.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: orderId })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                toast({ title: 'Thành công', message: 'Đã hủy đơn hàng!', type: 'success' });
                renderOrderProduct(); 
            } else {
                toast({ title: 'Lỗi', message: "Không thể hủy: " + data.message, type: 'error' });
            }
        })
        .catch(error => {
            console.error('Lỗi:', error);
            toast({ title: 'Lỗi', message: 'Lỗi kết nối Server!', type: 'error' });
        });
    }
}
document.addEventListener("DOMContentLoaded", function() {
    const footer = document.querySelector('.footer');

    if (footer) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    footer.classList.add('show');
                } else {
                    footer.classList.remove('show');
                }
            });
        }, {
            threshold: 0.1
        });

        observer.observe(footer);
    }
});