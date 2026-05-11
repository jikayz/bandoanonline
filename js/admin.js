let productsAll = [];
let ordersAll = [];
let usersAll = [];
let orderDetailsAll = [];

window.onload = async function() {
    checkLogin();
    
    fetchAdminProducts();
    fetchAdminUsers();

    await Promise.all([
        fetchAdminOrders(),   
        fetchOrderDetails()  
    ]);
    
    
    thongKe(0);
};

function checkLogin() {
    let currentUser = localStorage.getItem("currentuser") ? JSON.parse(localStorage.getItem("currentuser")) : null;
    if(currentUser == null || (currentUser.user_type != 1 && currentUser.user_type != 2 && currentUser.userType != 1 && currentUser.userType != 2)) {
        document.querySelector("body").innerHTML = `<div class="access-denied-section">
            <h1 style="text-align:center; margin-top:50px">TRUY CẬP BỊ TỪ CHỐI</h1>
            <p style="text-align:center">Bạn không có quyền quản trị hoặc chưa đăng nhập.</p>
            <div style="text-align:center; margin-top:20px"><a href="/" style="padding:10px 20px; background:red; color:white; text-decoration:none; border-radius:5px">Về trang chủ</a></div>
        </div>`;
    } else {
        document.getElementById("name-acc").innerHTML = currentUser.fullname;
        if (currentUser.user_type == 2 || currentUser.userType == 2) {
            let logo = document.querySelector(".your-channel img");
            if(logo) logo.style.display = "none";
            document.querySelector(".your-channel").innerHTML = "<span style='color:#B5292F; font-size:18px;'>KÊNH SHIPPER</span>";
            let sidebars = document.querySelectorAll(".sidebar-list-item.tab-content");
            let sections = document.querySelectorAll(".section");
            
            sidebars.forEach((tab, index) => {
                if (index !== 3) { 
                    tab.style.display = 'none';
                } else {
                    tab.click();
                }
            });
        }
    }
}


document.getElementById("logout-acc").addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem("currentuser");
    window.location = "index.html"; 
});

async function fetchAdminProducts() {
    try {
        const res = await fetch('./api/admin/products.php');
        productsAll = await res.json();
        showProduct();
        updateDashboardInfo();
    } catch (err) { console.error("Lỗi tải sản phẩm:", err); }
}

async function fetchAdminOrders() {
    try {
        const res = await fetch('./api/admin/orders.php'); 
        ordersAll = await res.json();
        
        showOrder(ordersAll);
        updateDashboardInfo();
        if(orderDetailsAll.length > 0) {
            thongKe(0); 
        }
        
    } catch (err) { console.error("Lỗi tải đơn hàng:", err); }
}

async function fetchOrderDetails() {
    try {
        const res = await fetch('./api/admin/order_details.php');
        orderDetailsAll = await res.json();
        thongKe(0); 
    } catch (err) { console.error("Lỗi tải chi tiết đơn:", err); }
}

async function fetchAdminUsers() {
    try {
        const res = await fetch('./api/admin/users.php');
        usersAll = await res.json();
        showUserArr(usersAll);
        updateDashboardInfo();
    } catch (err) { console.error("Lỗi tải users:", err); }
}

function updateDashboardInfo() {

    if(document.getElementById("amount-user")) document.getElementById("amount-user").innerHTML = usersAll.length;
    if(document.getElementById("amount-product")) document.getElementById("amount-product").innerHTML = productsAll.length;
    if(document.getElementById("amount-order")) document.getElementById("amount-order").innerHTML = ordersAll.length;
    
    let totalRevenue = ordersAll.reduce((sum, order) => {
        return sum + parseInt(order.tongtien || 0);
    }, 0);
    if(document.getElementById("doanh-thu")) {
        document.getElementById("doanh-thu").innerHTML = vnd(totalRevenue);
    }
}

function vnd(price) {
    return price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
}

const menuIconButton = document.querySelector(".menu-icon-btn");
const sidebar = document.querySelector(".sidebar");
if(menuIconButton) {
    menuIconButton.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });
}

const sidebars = document.querySelectorAll(".sidebar-list-item.tab-content");
const sections = document.querySelectorAll(".section");
for(let i = 0; i < sidebars.length; i++) {
    sidebars[i].onclick = function () {
        document.querySelector(".sidebar-list-item.active").classList.remove("active");
        document.querySelector(".section.active").classList.remove("active");
        sidebars[i].classList.add("active");
        sections[i].classList.add("active");
    };
}

let perPage = 10;
let currentPage = 1;
let productIndexCur = null; 

function showProduct() {
    let selectOp = document.getElementById('the-loai').value;
    let valeSearchInput = document.getElementById('form-search-product').value;
    let result = productsAll;

    if(selectOp == "Tất cả") {
        result = productsAll;
    } else if(selectOp == "Đã xóa" || selectOp == "Hết hàng") {
        result = productsAll.filter(item => item.status == 0);
    } else {
        result = productsAll.filter(item => item.category == selectOp);
    }

    if(valeSearchInput != "") {
        result = result.filter(item => item.title.toUpperCase().includes(valeSearchInput.toUpperCase()));
    }

    displayList(result, perPage, currentPage);
    setupPagination(result, perPage, currentPage);
}
function displayList(productArr, perPage, currentPage) {
    let start = (currentPage - 1) * perPage;
    let end = (currentPage - 1) * perPage + perPage;
    let productShow = productArr.slice(start, end);
    showProductArr(productShow);
}

function showProductArr(arr) {
    let productHtml = "";
    if(arr.length == 0) {
        productHtml = `<div class="no-result">Không có sản phẩm nào</div>`;
    } else {
        arr.forEach(product => {
            let badgeStatus = product.status == 1 ? 
                `<span style="background-color:#28a745; color:#fff; padding:2px 6px; border-radius:4px; font-size:12px; margin-left:10px;">Còn hàng</span>` : 
                `<span style="background-color:#dc3545; color:#fff; padding:2px 6px; border-radius:4px; font-size:12px; margin-left:10px;">Hết hàng</span>`;
            let btnCtl = `<button class="btn-delete" onclick="deleteProduct(${product.id})" title="Xóa"><i class="fa-regular fa-trash"></i></button>`;
            
            productHtml += `
            <div class="list">
                <div class="list-left">
                    <img src="${product.img}" alt="">
                    <div class="list-info">
                        <h4>${product.title} ${badgeStatus}</h4>
                        <p class="list-note">${product.desc || ''}</p>
                        <span class="list-category">${product.category}</span>
                    </div>
                </div>
                <div class="list-right">
                    <div class="list-price">
                        <span class="list-current-price">${vnd(product.price)}</span>                   
                    </div>
                    <div class="list-control">
                        <div class="list-tool">
                            <button class="btn-edit" onclick="editProduct(${product.id})" title="Sửa"><i class="fa-light fa-pen-to-square"></i></button>
                            ${btnCtl}
                        </div>                       
                    </div>
                </div> 
            </div>`;
        });
    }
    document.getElementById("show-product").innerHTML = productHtml;
}

function setupPagination(productArr, perPage) {
    document.querySelector('.page-nav-list').innerHTML = '';
    let page_count = Math.ceil(productArr.length / perPage);
    for (let i = 1; i <= page_count; i++) {
        let li = paginationChange(i, productArr, currentPage);
        document.querySelector('.page-nav-list').appendChild(li);
    }
}

function paginationChange(page, productArr, currentPage) {
    let node = document.createElement(`li`);
    node.classList.add('page-nav-item');
    node.innerHTML = `<a href="javascript:;">${page}</a>`;
    if (currentPage == page) node.classList.add('active');
    node.addEventListener('click', function () {
        currentPage = page;
        displayList(productArr, perPage, currentPage);
        let t = document.querySelectorAll('.page-nav-item.active');
        for (let i = 0; i < t.length; i++) { t[i].classList.remove('active'); }
        node.classList.add('active');
    })
    return node;
}


document.getElementById("btn-add-product").addEventListener("click", () => {
    document.querySelectorAll(".add-product-e").forEach(item => item.style.display = "block");
    document.querySelectorAll(".edit-product-e").forEach(item => item.style.display = "none");
    document.querySelector(".add-product").classList.add("open");
    setDefaultValueProduct();
});

function editProduct(id) {
    let product = productsAll.find(item => item.id == id);
    productIndexCur = id;
    
    document.querySelectorAll(".add-product-e").forEach(item => item.style.display = "none");
    document.querySelectorAll(".edit-product-e").forEach(item => item.style.display = "block");
    document.querySelector(".add-product").classList.add("open");

    document.querySelector(".upload-image-preview").src = product.img;
    document.getElementById("ten-mon").value = product.title;
    document.getElementById("gia-moi").value = product.price;
    document.getElementById("mo-ta").value = product.desc;
    document.getElementById("chon-mon").value = product.category;
    
    let statusDropdown = document.getElementById("edit_product_status");
    if(statusDropdown) {
        statusDropdown.value = product.status !== undefined ? product.status : 1;
    }
}

document.getElementById("add-product-button").addEventListener("click", (e) => {
    e.preventDefault();
    let title = document.getElementById("ten-mon").value;
    let price = document.getElementById("gia-moi").value;
    let desc = document.getElementById("mo-ta").value;
    let category = document.getElementById("chon-mon").value;

    let imgToSend = currentImageBase64 ? currentImageBase64 : "./assets/img/blank-image.png";

    if(title == "" || price == "") {
        toast({ title: "Chú ý", message: "Vui lòng nhập tên và giá!", type: "warning" });
        return;
    }

    fetch('./api/admin/product_add.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ title, price, img: imgToSend, category, desc })
    }).then(() => {
        toast({ title: "Thành công", message: "Đã thêm món mới!", type: "success" });
        document.querySelector(".add-product").classList.remove("open");
        currentImageBase64 = null; 
        
        fetchAdminProducts();
    });
});

document.getElementById("update-product-button").addEventListener("click", (e) => {
    e.preventDefault();
    
    let title = document.getElementById("ten-mon").value;
    let price = document.getElementById("gia-moi").value;
    let desc = document.getElementById("mo-ta").value;
    let category = document.getElementById("chon-mon").value;
    let statusDropdown = document.getElementById("edit_product_status");
    let statusValue = statusDropdown ? statusDropdown.value : 1;

    let imgToSend = "";

    if (currentImageBase64) {
        imgToSend = currentImageBase64;
    } else {
        let oldProduct = productsAll.find(item => item.id == productIndexCur);
        if (oldProduct) {
            imgToSend = oldProduct.img;
        }
    }

    if(title == "" || price == "") {
        toast({ title: "Chú ý", message: "Vui lòng nhập tên và giá!", type: "warning" });
        return;
    }

    fetch('./api/admin/product_update.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ 
            id: productIndexCur, 
            title: title, 
            price: price, 
            img: imgToSend,
            category: category, 
            desc: desc,
            status: statusValue 
        })
    })
    .then(res => res.text())
    .then(text => {
        try {
            return JSON.parse(text);
        } catch (e) {
            console.error("Lỗi server trả về:", text);
            throw new Error("Lỗi Server");
        }
    })
    .then(data => {
        toast({ title: "Thành công", message: "Đã cập nhật món ăn!", type: "success" });
        document.querySelector(".add-product").classList.remove("open");
        currentImageBase64 = null;
        document.getElementById("up-hinh-anh").value = ""; 
        
        fetchAdminProducts(); 
    })
    .catch(err => {
        console.error(err);
         toast({ title: "Lỗi", message: "Không cập nhật được", type: "error" });
    });
});

function deleteProduct(id) {
    if (confirm("Bạn có chắc muốn xóa món này?")) {
        fetch('./api/admin/product_delete.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({id: id})
        }).then(() => {
            toast({ title: 'Thành công', message: 'Đã xóa sản phẩm!', type: 'success' });
            fetchAdminProducts();
        });
    }
}

function restoreProduct(id) {
    if (confirm("Bạn muốn khôi phục món này?")) {
        fetch('./api/admin/product_restore.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({id: id})
        }).then(() => {
            toast({ title: 'Thành công', message: 'Đã khôi phục sản phẩm!', type: 'success' });
            fetchAdminProducts();
        });
    }
}

function setDefaultValueProduct() {
    document.querySelector(".upload-image-preview").src = "./assets/img/blank-image.png";
    document.getElementById("ten-mon").value = "";
    document.getElementById("gia-moi").value = "";
    document.getElementById("mo-ta").value = "";
    document.getElementById("up-hinh-anh").value = "";
}

let currentImageBase64 = null;

function uploadImage(input) {
    if(input.files && input.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            currentImageBase64 = e.target.result;

            document.querySelector(".upload-image-preview").src = e.target.result;
        }
        
        reader.readAsDataURL(input.files[0]);
    }
}

document.querySelectorAll(".modal-close").forEach(el => {
    el.onclick = () => {
        document.querySelectorAll(".modal").forEach(m => m.classList.remove("open"));
    }
});
function showOrder(arr) {
    let orderHtml = "";
    if(arr.length == 0) {
        orderHtml = `<td colspan="6" style="text-align: center;">Không có đơn hàng nào</td>`;
    } else {
        arr.forEach((item) => {
            let currentStatus = parseInt((item.status !== undefined) ? item.status : item.trangthai);
            let statusHtml = "";
            let isGiaoTanNoi = (item.payment_method || item.hinhthuc || "").toLowerCase().includes("tận nơi");
            
            if (currentStatus === 0) {
                statusHtml = `<span class="status-no-complete">Chờ xử lý</span>`;
            } else if (currentStatus === 1) {
                let text = isGiaoTanNoi ? "Đang giao" : "Chờ đến lấy";
                statusHtml = `<span class="status-no-complete" style="background-color: #2f86eb; color: #fff; border-color: #2f86eb;">${text}</span>`;
            } else if (currentStatus === 2) {
                let text = isGiaoTanNoi ? "Đã giao" : "Đã nhận hàng";
                statusHtml = `<span class="status-complete">${text}</span>`;
            } else if (currentStatus === 3) {
                statusHtml = `<span class="status-no-complete" style="background-color: #dc3545; color: #fff; border-color: #dc3545;">Hoàn hàng</span>`;
            }
            
            let rawDate = item.order_date || item.thoigiandat || item.created_at;
            let date = rawDate ? new Date(rawDate).toLocaleString('vi-VN') : '';
            let tenKhachHang = item.khachhang || item.receiver_name || '---';
            
            orderHtml += `
            <tr>
            <td>${item.id}</td>
            <td><span style="color: #2f86eb; font-weight: 600;">${tenKhachHang}</span></td>
            <td><span style="color: #e08d10; font-weight: 600;">${date}</span></td>
            <td>${vnd(item.tongtien || item.total_money || 0)}</td>                              
            <td>${statusHtml}</td>
            <td class="control">
                <button class="btn-detail" onclick="detailOrder(${item.id})"><i class="fa-regular fa-eye"></i> Chi tiết</button>
            </td>
            </tr>`;
        });
    }
    document.getElementById("showOrder").innerHTML = orderHtml;
}

function findOrder() {
    let statusFilter = document.getElementById("tinh-trang").value; 
    let searchText = document.getElementById("form-search-order").value.toLowerCase().trim();
    let dateStart = document.getElementById("time-start").value;
    let dateEnd = document.getElementById("time-end").value;

    let result = ordersAll.filter(item => {
        let currentStatus = parseInt((item.status !== undefined) ? item.status : item.trangthai);
        let isGiaoTanNoi = (item.payment_method || item.hinhthuc || "").toLowerCase().includes("tận nơi");
        
        let checkStatus = true;
        if (statusFilter !== "all") {
            if (statusFilter === "0") {
                checkStatus = (currentStatus === 0);
            } else if (statusFilter === "1_giao") {
                checkStatus = (currentStatus === 1 && isGiaoTanNoi);
            } else if (statusFilter === "1_lay") {
                checkStatus = (currentStatus === 1 && !isGiaoTanNoi);
            } else if (statusFilter === "2_giao") {
                checkStatus = (currentStatus === 2 && isGiaoTanNoi);
            } else if (statusFilter === "2_lay") {
                checkStatus = (currentStatus === 2 && !isGiaoTanNoi);
            } else if (statusFilter === "3") {
                checkStatus = (currentStatus === 3);
            }
        }

        let name = (item.receiver_name || item.khachhang || item.tenguoinhan || "").toLowerCase();
        let id = item.id.toString();
        let checkSearch = name.includes(searchText) || id.includes(searchText);

        let checkDate = true;
        let rawDate = item.order_date || item.created_at || item.thoigiandat;

        if(rawDate) {
            let orderTime = new Date(rawDate).getTime();
            if (dateStart) {
                let start = new Date(dateStart).setHours(0, 0, 0, 0);
                if (orderTime < start) checkDate = false;
            }
            if (dateEnd) {
                let end = new Date(dateEnd).setHours(23, 59, 59, 999);
                if (orderTime > end) checkDate = false;
            }
        }
        return checkStatus && checkSearch && checkDate;
    });

    showOrder(result);
}

function cancelSearchOrder() {
    let status = document.getElementById("tinh-trang");
    let search = document.getElementById("form-search-order");
    let start = document.getElementById("time-start");
    let end = document.getElementById("time-end");
    
    if (status) status.value = "all";
    if (search) search.value = "";
    if (start) start.value = "";
    if (end) end.value = "";
    
    showOrder(ordersAll);
    animateResetBtn("#btn-reset-order"); 
} 
function detailOrder(id) {
    let order = ordersAll.find(item => item.id == id);
    if (!order) return;

    let products = orderDetailsAll.filter(item => item.madon == id || item.order_id == id);
    if (products.length === 0 && order.cart) {
        try { products = JSON.parse(order.cart); } catch (e) {}
    }

    let listProductHtml = '';
    if (products && products.length > 0) {
        products.forEach(item => {
            let img = item.img || item.hinhanh || './assets/img/no-image.png';
            let title = item.title || item.tenmon || item.name;
            let price = parseInt(item.price || item.gia || 0);
            let qty = parseInt(item.soluong || item.quantity || 1);
            
            listProductHtml += `
                <div class="order-product">
                    <div class="order-product-left">
                        <img src="${img}" alt="">
                        <div class="order-product-info">
                            <h4>${title}</h4>
                            <p class="order-product-note"><i class="fa-light fa-pen"></i> ${item.note || 'Không có ghi chú'}</p>
                            <p class="order-product-quantity">SL: ${qty}</p>
                        </div>
                    </div>
                    <div class="order-product-right">
                        <div class="order-product-price">
                            <span class="order-product-current-price" style="color: #dc3545; font-weight: 500;">${vnd(price * qty)}</span>
                        </div>
                    </div>
                </div>`;
        });
    } else {
        listProductHtml = `<div style="text-align:center; color:#999; margin-top:50px;"><i class="fa-regular fa-basket-shopping" style="font-size:30px; margin-bottom:10px;"></i><br>Không tải được chi tiết món ăn từ CSDL.</div>`;
    }

    let date = new Date(order.order_date || order.thoigiandat || order.created_at).toLocaleDateString('vi-VN');
    let receiverName = order.receiver_name || order.khachhang || order.fullname || '---';
    let receiverPhone = order.receiver_phone || order.phone || order.sdtnhan || '---';
    let receiveAddress = order.receive_address || order.diachinhan || order.address || 'Nhận tại cửa hàng';
    let paymentMethod = order.payment_method || order.hinhthuc || 'Giao hàng tận nơi';
    let deliveryDate = order.delivery_date || order.ngaygiao || 'Hôm nay';
    let deliveryTime = order.delivery_time || order.thoigiangiao || 'Giao ngay';
    let orderNote = order.note || order.ghichu || 'Không có';

    document.querySelector(".modal-detail-order").innerHTML = `
        <div class="modal-detail-left">
            <div class="detail-order-group">
                ${listProductHtml}
            </div>
        </div>
        <div class="modal-detail-right">
            <ul class="detail-order-group">
                <li class="detail-order-item">
                    <span class="detail-order-item-left"><i class="fa-light fa-calendar-days"></i> Ngày đặt:</span>
                    <span class="detail-order-item-right">${date}</span>
                </li>
                <li class="detail-order-item">
                    <span class="detail-order-item-left"><i class="fa-light fa-user"></i> Người nhận:</span>
                    <span class="detail-order-item-right">${receiverName}</span>
                </li>
                <li class="detail-order-item">
                    <span class="detail-order-item-left"><i class="fa-light fa-phone"></i> SĐT:</span>
                    <span class="detail-order-item-right">${receiverPhone}</span>
                </li>
                <li class="detail-order-item">
                    <span class="detail-order-item-left"><i class="fa-light fa-truck"></i> Hình thức:</span>
                    <span class="detail-order-item-right" style="color: #2f86eb; font-weight: 500;">${paymentMethod}</span>
                </li>
                <li class="detail-order-item">
                    <span class="detail-order-item-left"><i class="fa-light fa-calendar-check"></i> Ngày nhận:</span>
                    <span class="detail-order-item-right">${deliveryDate}</span>
                </li>
                <li class="detail-order-item">
                    <span class="detail-order-item-left"><i class="fa-light fa-clock"></i> Giờ nhận:</span>
                    <span class="detail-order-item-right" style="color: #dc3545; font-weight: 500;">${deliveryTime}</span>
                </li>
                <li class="detail-order-item" style="border-bottom: none; padding-bottom: 0;">
                    <span class="detail-order-item-left"><i class="fa-light fa-location-dot"></i> Địa chỉ:</span>
                </li>
                <div style="background: #fff6ed; border: 1px solid #ffe0b2; padding: 8px 12px; border-radius: 4px; color: #666; font-size: 14px; margin-bottom: 10px;">
                    ${receiveAddress}
                </div>
                <li class="detail-order-item">
                    <span class="detail-order-item-left"><i class="fa-light fa-note-sticky"></i> Ghi chú:</span>
                    <span class="detail-order-item-right">${orderNote}</span>
                </li>
            </ul>
        </div>`;

    let currentUser = JSON.parse(localStorage.getItem("currentuser"));
    let isAdmin = (currentUser.user_type == 1 || currentUser.userType == 1);
    let isShipper = (currentUser.user_type == 2 || currentUser.userType == 2);
    
    let currentStatus = parseInt((order.status !== undefined) ? order.status : order.trangthai);
    let isGiaoTanNoi = paymentMethod.toLowerCase().includes("tận nơi");
    let btnStatus = "";
    
    let btnDelete = `<button class="modal-detail-btn" onclick="deleteOrder(${order.id})" style="background-color: #dc3545; color: white; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer;"><i class="fa-solid fa-trash"></i> Xóa đơn</button>`;

    if (currentStatus === 0) {
        if (isAdmin) {
            let textDuyet = isGiaoTanNoi ? "Giao cho Shipper" : "Duyệt (Chờ khách lấy)";
            btnStatus = `<button class="modal-detail-btn" onclick="changeStatus(${order.id}, 1)" style="background-color: #28a745; color: white; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; margin-left: 10px;">
                <i class="fa-solid fa-check"></i> ${textDuyet}
            </button>`;
        }
    } else if (currentStatus === 1) {
        if (isAdmin) {
            let btnRutLai = `<button class="modal-detail-btn" onclick="changeStatus(${order.id}, 0)" style="background-color: #ff9800; color: white; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; margin-left: 10px;">
                <i class="fa-solid fa-rotate-left"></i> Hoàn tác (Về chờ xử lý)
            </button>`;
            
            let btnDaNhan = "";
            if (!isGiaoTanNoi) {
                btnDaNhan = `<button class="modal-detail-btn" onclick="changeStatus(${order.id}, 2)" style="background-color: #28a745; color: white; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; margin-left: 10px;">
                    <i class="fa-solid fa-check-double"></i> Đã nhận hàng
                </button>`;
            }
            btnStatus = btnDaNhan + btnRutLai;
        }
        if (isShipper && isGiaoTanNoi) {
            btnStatus = `
            <button class="modal-detail-btn" onclick="changeStatus(${order.id}, 2)" style="background-color: #28a745; color: white; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; margin-left: 10px;">
                <i class="fa-solid fa-check-double"></i> Đã giao
            </button>
            <button class="modal-detail-btn" onclick="changeStatus(${order.id}, 3)" style="background-color: #dc3545; color: white; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; margin-left: 10px;">
                <i class="fa-solid fa-box-open"></i> Hoàn hàng
            </button>`;
        }
    } else if (currentStatus === 2 || currentStatus === 3) {
        if (isAdmin) {
            let textHoanTac = isGiaoTanNoi ? "Trở lại Shipper" : "Trở lại Chờ lấy";
            btnStatus = `<button class="modal-detail-btn" onclick="changeStatus(${order.id}, 1)" style="background-color: #ff9800; color: white; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; margin-left: 10px;">
                <i class="fa-solid fa-rotate-left"></i> ${textHoanTac}
            </button>`;
        } else if (isShipper && isGiaoTanNoi) {
            btnStatus = `<button class="modal-detail-btn" onclick="changeStatus(${order.id}, 1)" style="background-color: #ff9800; color: white; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; margin-left: 10px;">
                <i class="fa-solid fa-rotate-left"></i> Trở lại Đang giao
            </button>`;
        }
    }
    
    let renderBtnDelete = isAdmin ? btnDelete : '';
    let btnHtml = `<div class="group-btn-action" style="display: flex; justify-content: flex-end; align-items: center;">
                    ${renderBtnDelete} 
                    ${btnStatus}
               </div>`;

    document.querySelector(".modal-detail-bottom").innerHTML = `
    <div class="modal-detail-bottom-left" style="display: flex; flex-direction: column;">
        <span style="color: #666; font-size: 14px;">Tổng tiền</span>
        <span style="color: #dc3545; font-size: 20px; font-weight: bold;">${vnd(order.total_money || order.tongtien)}</span>
    </div>
    <div class="modal-detail-bottom-right">
        ${btnHtml}
    </div>`;
    
    document.querySelector(".modal.detail-order").classList.add("open");
}

function changeStatus(id, status) {
    fetch('./api/admin/order_status.php', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ id, status })
    }).then(() => {
        let msg = "";
        if (status == 1) msg = 'Đã cập nhật trạng thái: Đang giao hàng!';
        else if (status == 2) msg = 'Đã xác nhận giao hàng thành công!';
        else if (status == 3) msg = 'Đã cập nhật trạng thái Hoàn hàng!';
        else msg = 'Đã hoàn tác về chờ xử lý!';

        toast({ title: 'Thành công', message: msg, type: 'success' });
        document.querySelector(".modal.detail-order").classList.remove("open"); 
        fetchAdminOrders(); 
    }).catch(err => {
        console.error(err);
        toast({ title: 'Lỗi', message: 'Không thể cập nhật trạng thái', type: 'error' });
    });
}

let currentSortModeTK = 0; 

function thongKe(mode = 0) {
    if (mode === 1 || mode === 2) {
        currentSortModeTK = mode;
    } else {
        mode = currentSortModeTK;
    }

    let categoryFilter = document.getElementById("the-loai-tk").value;
    let searchText = document.getElementById("form-search-tk").value.toLowerCase().trim();
    let dateStart = document.getElementById("time-start-tk").value;
    let dateEnd = document.getElementById("time-end-tk").value;

    let stats = [];

    orderDetailsAll.forEach(detail => {
        let orderParent = ordersAll.find(ord => ord.id == detail.madon || ord.id == detail.order_id);

        if (!orderParent) return;

        let status = parseInt((orderParent.status !== undefined) ? orderParent.status : orderParent.trangthai);
        
        if (status !== 2) return; 

        let orderDate = orderParent.thoigiandat || orderParent.order_date || orderParent.created_at;
        if (orderDate) {
            let time = new Date(orderDate).getTime();
            if (dateStart) {
                let start = new Date(dateStart).setHours(0, 0, 0, 0);
                if (time < start) return; 
            }
            if (dateEnd) {
                let end = new Date(dateEnd).setHours(23, 59, 59, 999);
                if (time > end) return; 
            }
        }

        if (categoryFilter !== "Tất cả" && detail.category !== categoryFilter) {
            return;
        }

        if (searchText !== "" && !detail.title.toLowerCase().includes(searchText)) {
            return;
        }

        let productID = detail.product_id || detail.id; 
        let existingItem = stats.find(s => s.id == productID);

        let qty = parseInt(detail.soluong || detail.quantity);
        let price = parseInt(detail.price);

        if (existingItem) {
            existingItem.quantity += qty;
            existingItem.doanhthu += price * qty;
        } else {
            stats.push({
                id: productID,
                title: detail.title,
                img: detail.img,
                quantity: qty,
                doanhthu: price * qty,
                category: detail.category
            });
        }
    });

    if (mode === 1) stats.sort((a, b) => a.doanhthu - b.doanhthu);
    else if (mode === 2) stats.sort((a, b) => b.doanhthu - a.doanhthu);

    let html = "";
    if (stats.length === 0) {
        html = `<tr><td colspan="5" style="text-align:center;">Chưa có dữ liệu (Chỉ tính các đơn Đã Giao hoặc Khách Đã Nhận)</td></tr>`;
    } else {
        stats.forEach((item, index) => {
            html += `
            <tr>
                <td>${index + 1}</td>
                <td>
                    <div class="prod-img-title">
                        <img class="prd-img-tbl" src="${item.img || './assets/img/blank-image.png'}" alt="">
                        <p>${item.title}</p>
                    </div>
                </td>
                <td>${item.quantity}</td>
                <td><strong style="color: #e55039;">${vnd(item.doanhthu)}</strong></td>
                <td></td> 
            </tr>`;
        });
    }

    if(document.getElementById("quantity-product")) 
        document.getElementById("quantity-product").innerText = stats.length;
    
    let totalQty = stats.reduce((sum, item) => sum + item.quantity, 0);
    if(document.getElementById("quantity-order")) 
        document.getElementById("quantity-order").innerText = totalQty;

    let totalRevenue = stats.reduce((sum, item) => sum + item.doanhthu, 0);
    if(document.getElementById("quantity-sale")) 
        document.getElementById("quantity-sale").innerText = vnd(totalRevenue);

    let tableTk = document.getElementById("showTk");
    if (tableTk) tableTk.innerHTML = html;
    initDashboardCharts();
}
function showUser() {
    let roleFilter = document.getElementById("phan-quyen-user") ? document.getElementById("phan-quyen-user").value : "all";
    let searchText = document.getElementById("form-search-user").value.toLowerCase().trim();
    let dateStart = document.getElementById("time-start-user").value;
    let dateEnd = document.getElementById("time-end-user").value;

    let result = usersAll.filter(item => {
        let checkRole = true;
        if (roleFilter !== "all") {
            let userTypeVal = parseInt(item.user_type !== undefined ? item.user_type : 0);
            checkRole = (userTypeVal === parseInt(roleFilter));
        }

        let username = (item.username || "").toLowerCase();
        let fullname = (item.fullname || "").toLowerCase();
        let phone = (item.phone || "").toLowerCase();

        let checkSearch = username.includes(searchText) || 
                          fullname.includes(searchText) || 
                          phone.includes(searchText);

        let checkDate = true;
        let joinDate = item.join_date || item.join;

        if (joinDate) {
            let timeUser = new Date(joinDate).getTime();
            
            if (dateStart) {
                let start = new Date(dateStart).setHours(0, 0, 0, 0);
                if (timeUser < start) checkDate = false;
            }

            if (dateEnd) {
                let end = new Date(dateEnd).setHours(23, 59, 59, 999);
                if (timeUser > end) checkDate = false;
            }
        }

        return checkRole && checkSearch && checkDate;
    });

    showUserArr(result);
}

let btnAddUserOpen = document.querySelector(".btn-add-user"); 
if(!btnAddUserOpen) btnAddUserOpen = document.getElementById("btn-add-user");

if(btnAddUserOpen) {
    btnAddUserOpen.addEventListener("click", () => {
        document.querySelector(".signup").classList.add("open");
        document.querySelectorAll(".edit-account-e").forEach(item => item.style.display = "none");
        document.querySelectorAll(".add-account-e").forEach(item => item.style.display = "block");
        signUpFormReset();
    });
}
function editAccount(id) {
    let user = usersAll.find(item => item.id == id);
    if(!user) return;
    userIndexCur = user.id;

    document.querySelector(".signup").classList.add("open");
    document.querySelectorAll(".add-account-e").forEach(item => item.style.display = "none");
    document.querySelectorAll(".edit-account-e").forEach(item => item.style.display = "block");

    document.getElementById("user-name").value = user.username || "";
    document.getElementById("fullname").value = user.fullname || "";
    document.getElementById("phone").value = user.phone || "";
    document.getElementById("password").value = user.password || "";
    
    let roleSelect = document.getElementById("user-role");
    if(roleSelect) roleSelect.value = user.user_type !== undefined ? user.user_type : 0;
    
    let statusCheck = document.getElementById("user-status");
    if(statusCheck) statusCheck.checked = (user.status == 1);
}

let btnSubmitAddUser = document.getElementById("signup-button");
if(btnSubmitAddUser) {
    btnSubmitAddUser.addEventListener("click", (e) => {
        e.preventDefault();
        
        let username = document.getElementById("user-name").value.trim();
        let fullname = document.getElementById("fullname").value.trim();
        let phone = document.getElementById("phone").value.trim();
        let password = document.getElementById("password").value.trim();
        let roleSelect = document.getElementById("user-role");
        let user_type = roleSelect ? parseInt(roleSelect.value) : 0;

        if(username == "" || fullname == "" || phone == "" || password == "") {
            toast({ title: 'Cảnh báo', message: 'Vui lòng nhập đủ thông tin!', type: 'warning' });
            return;
        }

        fetch('./api/admin/user_add.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ 
                username: username, 
                fullname: fullname, 
                phone: phone, 
                password: password, 
                status: 1, 
                user_type: user_type
            })
        }).then(res => res.json()).then(data => {
            if(data.success) {
                toast({ title: 'Thành công', message: 'Đã thêm tài khoản!', type: 'success' });
                document.querySelector(".signup").classList.remove("open");
                fetchAdminUsers();
                signUpFormReset();
            } else {
                toast({ title: 'Lỗi', message: data.message, type: 'error' });
            }
        });
    });
}

let btnSubmitUpdateUser = document.getElementById("btn-update-account");
if(btnSubmitUpdateUser) {
    btnSubmitUpdateUser.addEventListener("click", (e) => {
        e.preventDefault();
        
        let username = document.getElementById("user-name").value.trim();
        let fullname = document.getElementById("fullname").value.trim();
        let phone = document.getElementById("phone").value.trim();
        let password = document.getElementById("password").value.trim();
        let roleSelect = document.getElementById("user-role");
        let user_type = roleSelect ? parseInt(roleSelect.value) : 0;
        
        let statusCheck = document.getElementById("user-status");
        let status = (statusCheck && statusCheck.checked) ? 1 : 0;

        fetch('./api/admin/user_update.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ 
                id: userIndexCur, 
                username: username, 
                fullname: fullname, 
                phone: phone, 
                password: password, 
                status: status, 
                user_type: user_type
            })
        }).then(res => res.json()).then(data => {
            if(data.success) {
                toast({ title: 'Thành công', message: 'Cập nhật thành công!', type: 'success' });
                document.querySelector(".signup").classList.remove("open");
                fetchAdminUsers();
            } else {
                toast({ title: 'Lỗi', message: data.message, type: 'error' });
            }
        });
    });
}

function deleteAccount(id, name) {
    if(confirm(`Bạn có chắc muốn xóa tài khoản "${name}"?`)) {
        fetch('./api/admin/user_delete.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ id: id })
        }).then(res => res.json()).then(data => {
            if(data.success) {
                toast({ title: 'Thành công', message: 'Đã xóa tài khoản!', type: 'success' });
                fetchAdminUsers();
            } else {
                toast({ title: 'Lỗi', message: "Không thể xóa: " + data.message, type: 'error' });
            }
        });
    }
}

function signUpFormReset() {
    document.getElementById("user-name").value = "";
    document.getElementById('fullname').value = "";
    document.getElementById('phone').value = "";
    document.getElementById('password').value = "";
    let roleSelect = document.getElementById("user-role");
    if(roleSelect) roleSelect.value = 0;
}

function animateResetBtn(btnSelector) {
    let icon = document.querySelector(btnSelector + " i");
    if (icon) {
        icon.classList.add("fa-spin"); 
        setTimeout(() => {
            icon.classList.remove("fa-spin"); 
        }, 500);
    }
}


function cancelSearchProduct() {
    let sort = document.getElementById("the-loai");
    let search = document.getElementById("form-search-product");
    if (sort) sort.value = "Tất cả";
    if (search) search.value = "";
    
    showProduct(); 
    
    animateResetBtn("#btn-cancel-product"); 
}

function cancelSearchUser() {
    let status = document.getElementById("tinh-trang-user");
    let search = document.getElementById("form-search-user");
    let start = document.getElementById("time-start-user");
    let end = document.getElementById("time-end-user");

    if (status) status.value = "2";
    if (search) search.value = "";
    if (start) start.value = "";
    if (end) end.value = "";
    
    showUserArr(usersAll);
    
    let btn = document.querySelector(".admin-control-right .btn-reset-order i");
    if(btn) {
        btn.classList.add("fa-spin");
        setTimeout(() => btn.classList.remove("fa-spin"), 500);
    }
}
function cancelSearchUser() {
    let role = document.getElementById("phan-quyen-user");
    let search = document.getElementById("form-search-user");
    let start = document.getElementById("time-start-user");
    let end = document.getElementById("time-end-user");

    if (role) role.value = "all";
    if (search) search.value = "";
    if (start) start.value = "";
    if (end) end.value = "";
    
    showUserArr(usersAll);
    
    let btn = document.querySelector(".admin-control-right .btn-reset-order i");
    if(btn) {
        btn.classList.add("fa-spin");
        setTimeout(() => btn.classList.remove("fa-spin"), 500);
    }
}

function cancelSearchStatistics() {
    let category = document.getElementById("the-loai-tk");
    let search = document.getElementById("form-search-tk");
    let start = document.getElementById("time-start-tk");
    let end = document.getElementById("time-end-tk");
    if (category) category.value = "Tất cả";
    if (search) search.value = "";
    if (start) start.value = "";
    if (end) end.value = "";
    animateResetBtn("#btn-reset-thongke");
    Promise.all([
        fetchAdminOrders(),
        fetchOrderDetails()
    ]).then(() => {
        thongKe(0);
    });
}

function deleteOrder(id) {
    if (confirm("Bạn có chắc chắn muốn xóa vĩnh viễn đơn hàng #" + id + " không?")) {
        fetch('./api/delete_order.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: id })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                toast({ title: 'Thành công', message: 'Đã xóa đơn hàng!', type: 'success' });
                
                document.querySelector(".modal.detail-order").classList.remove("open");
                
                fetchAdminOrders(); 
                
            } else {
                toast({ title: 'Lỗi', message: "Không thể xóa: " + data.message, type: 'error' });
            }
        })
        .catch(error => {
            console.error('Lỗi:', error);
            toast({ title: 'Lỗi', message: 'Lỗi kết nối Server!', type: 'error' });
        });
    }
}
let userIndexCur = null; 

function showUserArr(arr) {
    let html = '';
    
    if (arr.length === 0) {
        html = `<tr><td colspan="7" style="text-align: center;">Không có dữ liệu khách hàng</td></tr>`;
    } else {
        arr.forEach((acc, index) => {
            let status = acc.status == 1 ? 
                '<span class="status-complete" style="background-color:#28a745; color:#fff; padding:4px 8px; border-radius:4px; font-size:12px;">Hoạt động</span>' : 
                '<span class="status-no-complete" style="background-color:#dc3545; color:#fff; padding:4px 8px; border-radius:4px; font-size:12px;">Bị khóa</span>';
            
            let date = acc.join_date || acc.join || acc.created_at;
            let dateDisplay = date ? new Date(date).toLocaleDateString('vi-VN') : '---';
            
            let userTypeVal = parseInt(acc.user_type !== undefined ? acc.user_type : 0);
            let roleHtml = "";
            if(userTypeVal === 1) {
                roleHtml = `<span style="color:#dc3545; font-weight:bold;">Admin</span>`;
            } else if(userTypeVal === 2) {
                roleHtml = `<span style="color:#ff9800; font-weight:bold;">Shipper</span>`;
            } else {
                roleHtml = `<span style="color:#2f86eb; font-weight:500;">Khách hàng</span>`;
            }

            let usernameDisplay = acc.username ? `<span style="font-weight:bold; color:#2f86eb;">${acc.username}</span>` : '<span style="color:#999; font-style:italic">Chưa đặt</span>';
            
            let fullnameDisplay = `<span style="color: #28a745; font-weight: 600;">${acc.fullname || '---'}</span>`;

            html += `<tr>
                <td>${usernameDisplay}</td>
                <td>${fullnameDisplay}</td>
                <td>${acc.phone || '---'}</td>
                <td>${dateDisplay}</td>
                <td>${roleHtml}</td>
                <td>${status}</td>
                <td class="control control-table">
                    <button class="btn-edit" onclick="editAccount(${acc.id})" title="Sửa"><i class="fa-light fa-pen-to-square"></i></button>
                    <button class="btn-delete" onclick="deleteAccount(${acc.id}, '${acc.username || acc.fullname}')" title="Xóa"><i class="fa-regular fa-trash"></i></button>
                </td>
            </tr>`
        });
    }

    html += `<style>
        .table { overflow-x: hidden !important; }
        .table table td { white-space: normal !important; padding: 12px 5px !important; }
    </style>`;

    let showUserElement = document.getElementById('show-user');
    if (showUserElement) {
        showUserElement.innerHTML = html;
    }
}
window.vouchersAll = []; 

function saveVoucher() {
    let code = document.getElementById('v-code').value.trim().toUpperCase();
    let type = document.getElementById('v-type').value;
    let value = document.getElementById('v-value').value;
    let min = document.getElementById('v-min').value || 0;
    let max = document.getElementById('v-max').value || 0;
    let limit = document.getElementById('v-limit').value || 0;
    let start = document.getElementById('v-start').value;
    let end = document.getElementById('v-end').value;
    let isActive = document.getElementById('v-active').checked ? 1 : 0;

    if (code === "") { toast({ title: 'Cảnh báo', message: 'Vui lòng nhập Mã Code!', type: 'warning' }); return; }
    if (value === "" || parseInt(value) <= 0) { toast({ title: 'Cảnh báo', message: 'Giá trị giảm phải lớn hơn 0!', type: 'warning' }); return; }
    if (type === 'percent' && parseInt(value) > 100) { toast({ title: 'Cảnh báo', message: 'Phần trăm giảm không được vượt quá 100%!', type: 'warning' }); return; }

    let voucherData = { code, type, value, min, max, limit, start, end, status: isActive };

    fetch('./api/create_voucher.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(voucherData)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            toast({ title: 'Thành công', message: 'Đã tạo mã giảm giá!', type: 'success' });
            resetVoucherForm();
            loadVouchers();
        } else { toast({ title: 'Thất bại', message: data.message, type: 'error' }); }
    });
}

function loadVouchers() {
    fetch('./api/get_vouchers.php')
    .then(res => res.json())
    .then(response => {
        if (response.success) {
            window.vouchersAll = response.data;
            let html = '';
            let badgeCount = document.querySelector('.badge-count');
            if(badgeCount) badgeCount.innerText = window.vouchersAll.length + ' mã';

            if (window.vouchersAll.length === 0) {
                html = `<tr><td colspan="8" style="text-align: center; padding: 20px; color: #888;">Chưa có mã giảm giá nào được tạo.</td></tr>`;
            } else {
                window.vouchersAll.forEach(item => {
                    let typeBadge = item.discount_type === 'percent' ? 'Phần trăm' : 'Tiền mặt';
                    let valueDisplay = item.discount_type === 'percent' ? item.discount_value + '%' : parseInt(item.discount_value).toLocaleString('vi-VN') + 'đ';
                    let minDisplay = item.min_order_value > 0 ? parseInt(item.min_order_value).toLocaleString('vi-VN') + 'đ' : '0đ';
                    let maxDisplay = item.max_discount > 0 ? parseInt(item.max_discount).toLocaleString('vi-VN') + 'đ' : 'Vô hạn';
                    let limitDisplay = item.usage_limit > 0 ? item.usage_limit : '∞';
                    let usedCount = item.used_count || 0;
                    let startDate = item.start_date ? item.start_date : '---';
                    let endDate = item.end_date ? item.end_date : '---';
                    let statusHtml = item.status == 1 ? 
                        `<span class="status-active" style="background: #e8f5e9; color: #2e7d32; padding: 5px 10px; border-radius: 20px; font-size: 12px;"><i class="fa-solid fa-circle" style="font-size: 8px; margin-right: 4px;"></i> Đang bật</span>` : 
                        `<span class="status-active" style="background: #ffebee; color: #c62828; padding: 5px 10px; border-radius: 20px; font-size: 12px;"><i class="fa-solid fa-circle" style="font-size: 8px; margin-right: 4px;"></i> Đã tắt</span>`;

                    html += `
                        <tr>
                            <td><strong style="color: #2f86eb; font-size: 14px;">${item.code}</strong></td>
                            <td style="color: #666; text-transform: capitalize; font-size: 13px;">${typeBadge}</td>
                            <td style="font-weight: bold; color: #B5292F;">${valueDisplay}</td>
                            <td class="text-sm">Từ: ${minDisplay}<br>Đến: ${maxDisplay}</td>
                            <td>${usedCount} / ${limitDisplay}</td>
                            <td class="text-sm">${startDate}<br>đến ${endDate}</td>
                            <td>${statusHtml}</td>
                            <td style="white-space: nowrap; text-align: center; padding: 8px 5px;">
                                <button class="btn-action btn-edit" onclick="editVoucher('${item.code}')" title="Sửa mã ${item.code}" style="background: #ff9800; color: #fff; border: none; padding: 6px 8px; border-radius: 4px; cursor: pointer; margin-right: 3px; font-size: 14px;"><i class="fa-regular fa-pen-to-square"></i></button>
                                <button class="btn-action btn-delete" onclick="deleteVoucher('${item.code}')" title="Xóa mã ${item.code}" style="background: #dc3545; color: #fff; border: none; padding: 6px 8px; border-radius: 4px; cursor: pointer; font-size: 14px;"><i class="fa-regular fa-trash-can"></i></button>
                            </td>
                        </tr>`;
                });
            }
            document.getElementById('voucher-list-body').innerHTML = html;
        }
    });
}

function deleteVoucher(code) {
    if (confirm(`Bạn có chắc muốn xóa mã giảm giá "${code}"?`)) {
        fetch('./api/delete_voucher.php', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: code })
        }).then(res => res.json()).then(data => {
            if (data.success) { toast({ title: 'Thành công', message: 'Đã xóa mã!', type: 'success' }); loadVouchers(); }
        });
    }
}

function resetVoucherForm() {
    document.getElementById('v-code').value = '';
    document.getElementById('v-code').disabled = false;
    document.getElementById('v-type').value = 'percent';
    document.getElementById('v-value').value = '';
    document.getElementById('v-min').value = '0';
    document.getElementById('v-max').value = '0';
    document.getElementById('v-limit').value = '0';
    document.getElementById('v-start').value = '';
    document.getElementById('v-end').value = '';
    document.getElementById('v-active').checked = true;

    let titleEl = document.getElementById('voucher-form-title');
    if(titleEl) titleEl.innerText = 'Tạo mã giảm giá';
    
    let btnAdd = document.getElementById('btn-add-voucher');
    let btnUpdate = document.getElementById('btn-update-voucher');
    let btnCancel = document.getElementById('btn-cancel-voucher');
    
    if(btnAdd) btnAdd.style.display = 'inline-block';
    if(btnUpdate) btnUpdate.style.display = 'none';
    if(btnCancel) btnCancel.style.display = 'none';
}

function editVoucher(code) {
    let voucher = window.vouchersAll.find(v => v.code === code);
    if (!voucher) return;

    document.getElementById('v-code').value = voucher.code;
    document.getElementById('v-code').disabled = true; 
    document.getElementById('v-type').value = voucher.discount_type;
    document.getElementById('v-value').value = voucher.discount_value;
    document.getElementById('v-min').value = voucher.min_order_value || 0;
    document.getElementById('v-max').value = voucher.max_discount || 0;
    document.getElementById('v-limit').value = voucher.usage_limit || 0;
    document.getElementById('v-start').value = voucher.start_date || '';
    document.getElementById('v-end').value = voucher.end_date || '';
    document.getElementById('v-active').checked = (voucher.status == 1);

    let titleEl = document.getElementById('voucher-form-title');
    if(titleEl) titleEl.innerText = 'Chỉnh sửa mã: ' + code;
    
    let btnAdd = document.getElementById('btn-add-voucher');
    let btnUpdate = document.getElementById('btn-update-voucher');
    let btnCancel = document.getElementById('btn-cancel-voucher');
    
    if(btnAdd) btnAdd.style.display = 'none';
    if(btnUpdate) btnUpdate.style.display = 'inline-block';
    if(btnCancel) btnCancel.style.display = 'inline-block';

    let formCard = document.querySelector('.create-voucher-card');
    if(formCard) formCard.scrollIntoView({ behavior: 'smooth' }); 
}

function updateVoucher() {
    let code = document.getElementById('v-code').value.trim();
    let type = document.getElementById('v-type').value;
    let value = document.getElementById('v-value').value;
    let min = document.getElementById('v-min').value || 0;
    let max = document.getElementById('v-max').value || 0;
    let limit = document.getElementById('v-limit').value || 0;
    let start = document.getElementById('v-start').value;
    let end = document.getElementById('v-end').value;
    let isActive = document.getElementById('v-active').checked ? 1 : 0;

    if (value === "" || parseInt(value) <= 0) { toast({ title: 'Cảnh báo', message: 'Giá trị giảm phải lớn hơn 0!', type: 'warning' }); return; }

    let voucherData = { code, type, value, min, max, limit, start, end, status: isActive };

    fetch('./api/update_voucher.php', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(voucherData)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            toast({ title: 'Thành công', message: 'Đã cập nhật thay đổi!', type: 'success' });
            resetVoucherForm();
            loadVouchers();
        } else { toast({ title: 'Lỗi', message: data.message, type: 'error' }); }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    loadVouchers();
});
let categoryChart = null;
let revenueChart = null;


function initDashboardCharts() {
    let categoryFilter = document.getElementById("the-loai-tk") ? document.getElementById("the-loai-tk").value : "Tất cả";
    let searchText = document.getElementById("form-search-tk") ? document.getElementById("form-search-tk").value.toLowerCase().trim() : "";
    let dateStart = document.getElementById("time-start-tk") ? document.getElementById("time-start-tk").value : "";
    let dateEnd = document.getElementById("time-end-tk") ? document.getElementById("time-end-tk").value : "";

    let completedOrders = ordersAll.filter(ord => {
        let status = parseInt((ord.status !== undefined) ? ord.status : ord.trangthai);
        if (status !== 2) return false;

        let orderDate = ord.thoigiandat || ord.order_date || ord.created_at;
        if (orderDate) {
            let time = new Date(orderDate).getTime();
            if (dateStart) {
                let start = new Date(dateStart).setHours(0, 0, 0, 0);
                if (time < start) return false;
            }
            if (dateEnd) {
                let end = new Date(dateEnd).setHours(23, 59, 59, 999);
                if (time > end) return false;
            }
        }
        return true;
    });

    let categoryStats = {};
    let productStats = [];
    let dailyRev = {}; 

    orderDetailsAll.forEach(detail => {
        let orderParent = completedOrders.find(ord => ord.id == detail.madon || ord.id == detail.order_id);
        if (!orderParent) return; 

        if (categoryFilter !== "Tất cả" && detail.category !== categoryFilter) return;
        if (searchText !== "" && !(detail.title || "").toLowerCase().includes(searchText)) return;

        let qty = parseInt(detail.soluong || detail.quantity);
        let price = parseInt(detail.price || 0);
        let cat = detail.category || 'Món khác';
        let title = detail.title;

        if(categoryStats[cat]) {
            categoryStats[cat] += qty;
        } else {
            categoryStats[cat] = qty;
        }

        let pId = detail.product_id || detail.id;
        let existingProduct = productStats.find(p => p.id == pId);
        if(existingProduct) {
            existingProduct.qty += qty;
        } else {
            productStats.push({ id: pId, title: title, qty: qty });
        }

        let rawDate = orderParent.thoigiandat || orderParent.order_date || orderParent.created_at;
        if(rawDate) {
            let d = new Date(rawDate);
            let yyyy = d.getFullYear();
            let mm = String(d.getMonth() + 1).padStart(2, '0');
            let dd = String(d.getDate()).padStart(2, '0');
            let dateKey = `${yyyy}-${mm}-${dd}`;
            
            if (!dailyRev[dateKey]) dailyRev[dateKey] = 0;
            dailyRev[dateKey] += (price * qty);
        }
    });

    let catLabels = Object.keys(categoryStats);
    let catData = Object.values(categoryStats);
    let catColors = ['#b5292f', '#f39c12', '#3498db', '#2ecc71', '#9b59b6', '#34495e', '#e67e22'];

    if(catLabels.length === 0) {
        catLabels = ['Chưa có dữ liệu'];
        catData = [1];
        catColors = ['#eee'];
    }

    const ctxCategory = document.getElementById('categoryChart');
    if(ctxCategory) {
        if(categoryChart) categoryChart.destroy(); 
        categoryChart = new Chart(ctxCategory.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: catLabels,
                datasets: [{
                    data: catData,
                    backgroundColor: catColors.slice(0, catLabels.length),
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            plugins: [ChartDataLabels],
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: {
                    legend: { position: 'right', labels: { usePointStyle: true, padding: 20 } },
                    datalabels: {
                        color: '#fff',
                        font: { weight: 'bold', size: 14 },
                        formatter: (value, ctx) => {
                            if(catLabels[0] === 'Chưa có dữ liệu') return '';
                            let sum = 0;
                            let dataArr = ctx.chart.data.datasets[0].data;
                            dataArr.map(data => { sum += data; });
                            return (value * 100 / sum).toFixed(0) + "%";
                        }
                    }
                }
            }
        });
    }

    productStats.sort((a, b) => b.qty - a.qty); 
    let top4Products = productStats.slice(0, 4);
    let maxQty = top4Products.length > 0 ? top4Products[0].qty : 1;

    let topProductsHtml = '';
    let barColors = ['#b5292f', '#f39c12', '#3498db', '#2ecc71'];

    if(top4Products.length === 0) {
        topProductsHtml = '<p style="text-align:center; color:#888; margin-top:30px;">Chưa có dữ liệu thống kê</p>';
    } else {
        top4Products.forEach((prod, index) => {
            let percent = Math.round((prod.qty / maxQty) * 100);
            let barColor = barColors[index % barColors.length];
            topProductsHtml += `
                <div class="top-product-item">
                    <div class="top-product-info"><span>${prod.title}</span> <span>Đã bán: ${prod.qty}</span></div>
                    <div class="top-product-bar-bg"><div class="top-product-bar-fill" style="width: ${percent}%; background: ${barColor};"></div></div>
                </div>
            `;
        });
    }
    let topContainer = document.querySelector('.top-products-list');
    if(topContainer) topContainer.innerHTML = topProductsHtml;

    let chartLabels = [];
    let chartData = [];

    if (dateStart && dateEnd) {
        let dIterator = new Date(dateStart);
        let endLimit = new Date(dateEnd);
        dIterator.setHours(0,0,0,0);
        endLimit.setHours(0,0,0,0);

        let daysCount = 0;
        while(dIterator <= endLimit && daysCount <= 365) {
            let yyyy = dIterator.getFullYear();
            let mm = String(dIterator.getMonth() + 1).padStart(2, '0');
            let dd = String(dIterator.getDate()).padStart(2, '0');
            let dateKey = `${yyyy}-${mm}-${dd}`;
            
            chartLabels.push(`${dd}/${mm}/${yyyy}`);
            chartData.push(dailyRev[dateKey] || 0);
            
            dIterator.setDate(dIterator.getDate() + 1);
            daysCount++;
        }
    } else {
        let sortedKeys = Object.keys(dailyRev).sort();
        if (sortedKeys.length > 0) {
            sortedKeys.forEach(key => {
                let [y, m, d] = key.split('-');
                chartLabels.push(`${d}/${m}/${y}`);
                chartData.push(dailyRev[key]);
            });
        } else {
            for (let i = 6; i >= 0; i--) {
                let d = new Date();
                d.setDate(d.getDate() - i);
                let dd = String(d.getDate()).padStart(2, '0');
                let mm = String(d.getMonth() + 1).padStart(2, '0');
                let yyyy = d.getFullYear();
                chartLabels.push(`${dd}/${mm}/${yyyy}`);
                chartData.push(0);
            }
        }
    }

    let revTitleEl = document.querySelector('.chart-card.large .chart-title');
    if(revTitleEl) {
        if(dateStart && dateEnd) {
            let s = new Date(dateStart).toLocaleDateString('vi-VN');
            let e = new Date(dateEnd).toLocaleDateString('vi-VN');
            revTitleEl.innerHTML = `<i class="fa-light fa-chart-line-up"></i> Hiệu suất Doanh thu (${s} - ${e})`;
        } else {
            revTitleEl.innerHTML = `<i class="fa-light fa-chart-line-up"></i> Hiệu suất Doanh thu (Tổng quan)`;
        }
    }

    const ctxRevenue = document.getElementById('revenueChart');
    if(ctxRevenue) {
        if(revenueChart) revenueChart.destroy(); 

        revenueChart = new Chart(ctxRevenue.getContext('2d'), {
            type: 'line',
            data: {
                labels: chartLabels,
                datasets: [{
                    label: 'Doanh thu (VNĐ)',
                    data: chartData,
                    borderColor: '#b5292f',
                    backgroundColor: 'rgba(181, 41, 47, 0.15)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#fff',
                    pointBorderColor: '#b5292f',
                    pointBorderWidth: 2,
                    pointRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { 
                    legend: { display: false },
                    datalabels: { display: false }
                }, 
                scales: {
                    y: { beginAtZero: true, grid: { borderDash: [5, 5] } },
                    x: { grid: { display: false } }
                }
            }
        });
    }
}