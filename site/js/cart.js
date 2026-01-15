let cart = {
    items: [],
    total: 0,
    
    // Инициализация корзины из localStorage
    init() {
        const savedCart = localStorage.getItem('flowerShopCart');
        if (savedCart) {
            const parsedCart = JSON.parse(savedCart);
            this.items = parsedCart.items || [];
            this.total = parsedCart.total || 0;
        }
        this.updateCartDisplay();
    },
    
    // Добавление товара в корзину
    addItem(productId, productName, productPrice, quantity = 1) {
        // Проверяем, есть ли товар уже в корзине
        const existingItem = this.items.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                id: productId,
                name: productName,
                price: parseInt(productPrice),
                quantity: quantity
            });
        }
        
        this.calculateTotal();
        this.saveToLocalStorage();
        this.updateCartDisplay();
        this.showAddToCartModal();
    },
    
    // Удаление товара из корзины
    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.calculateTotal();
        this.saveToLocalStorage();
        this.updateCartDisplay();
    },
    
    // Изменение количества товара
    updateQuantity(productId, newQuantity) {
        if (newQuantity < 1) {
            this.removeItem(productId);
            return;
        }
        
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = newQuantity;
            this.calculateTotal();
            this.saveToLocalStorage();
            this.updateCartDisplay();
        }
    },
    
    // Очистка корзины
    clearCart() {
        this.items = [];
        this.total = 0;
        this.saveToLocalStorage();
        this.updateCartDisplay();
    },
    
    // Подсчет общей суммы
    calculateTotal() {
        this.total = this.items.reduce((sum, item) => {
            return sum + (item.price * item.quantity);
        }, 0);
    },
    
    // Сохранение в localStorage
    saveToLocalStorage() {
        const cartData = {
            items: this.items,
            total: this.total
        };
        localStorage.setItem('flowerShopCart', JSON.stringify(cartData));
    },
    
    // Обновление отображения корзины в интерфейсе
    updateCartDisplay() {
        // Обновляем счетчик в шапке
        const totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
        const cartCountElements = document.querySelectorAll('.cart-count');
        
        cartCountElements.forEach(element => {
            element.textContent = totalItems;
        });
        
        // Обновляем страницу корзины, если она открыта
        if (document.querySelector('.cart-page')) {
            this.renderCartPage();
        }
        
        // Обновляем страницу оформления заказа, если она открыта
        if (document.querySelector('.checkout-page')) {
            this.renderCheckoutTotal();
        }
    },
    
    
    
    // Отрисовка страницы корзины
    renderCartPage() {
        const cartContainer = document.getElementById('cart-items');
        const cartTotalElement = document.getElementById('cart-total');
        
        if (!cartContainer) return;
        
        if (this.items.length === 0) {
            cartContainer.innerHTML = `
                <div class="empty-cart">
                    <h3>Ваша корзина пуста</h3>
                    <p>Добавьте товары из каталога, чтобы сделать заказ</p>
                    <a href="catalog.html" class="btn">Перейти в каталог</a>
                </div>
            `;
            if (cartTotalElement) cartTotalElement.textContent = '0 руб';
            return;
        }
        
        // Генерация HTML для товаров в корзине
        let cartHTML = '';
        
        this.items.forEach(item => {
            const itemTotal = item.price * item.quantity;
            cartHTML += `
                <div class="cart-item" data-id="${item.id}">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p class="cart-item-price">${item.price} руб/шт</p>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn minus" data-id="${item.id}">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn plus" data-id="${item.id}">+</button>
                    </div>
                    <div class="cart-item-total">
                        <span>${itemTotal} руб</span>
                    </div>
                    <div class="cart-item-remove">
                        <button class="remove-btn" data-id="${item.id}">&times;</button>
                    </div>
                </div>
            `;
        });
        
        cartContainer.innerHTML = cartHTML;
        if (cartTotalElement) cartTotalElement.textContent = `${this.total} руб`;
        
        // Добавляем обработчики событий для кнопок
        this.addCartEventListeners();
    },
    
    // Отрисовка итоговой суммы на странице оформления заказа
    renderCheckoutTotal() {
        const checkoutTotalElement = document.getElementById('checkout-total');
        if (checkoutTotalElement) {
            checkoutTotalElement.textContent = `${this.total} руб`;
        }
    },
    
    // Добавление обработчиков событий для кнопок в корзине
    addCartEventListeners() {
        // Кнопки увеличения/уменьшения количества
        const minusButtons = document.querySelectorAll('.quantity-btn.minus');
        const plusButtons = document.querySelectorAll('.quantity-btn.plus');
        const removeButtons = document.querySelectorAll('.remove-btn');
        
        minusButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = e.target.getAttribute('data-id');
                const item = this.items.find(item => item.id === productId);
                if (item) {
                    this.updateQuantity(productId, item.quantity - 1);
                }
            });
        });
        
        plusButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = e.target.getAttribute('data-id');
                const item = this.items.find(item => item.id === productId);
                if (item) {
                    this.updateQuantity(productId, item.quantity + 1);
                }
            });
        });
        
        removeButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = e.target.getAttribute('data-id');
                this.removeItem(productId);
            });
        });
    }
};

// Инициализация корзины при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    cart.init();
    
    // Обработчики для кнопок "Добавить в корзину"
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            const productName = this.getAttribute('data-name');
            const productPrice = this.getAttribute('data-price');
            
            cart.addItem(productId, productName, productPrice, 1);
        });
    });
    
    // Обработка формы заказа
    const orderForm = document.getElementById('order-form');
    if (orderForm) {
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (cart.items.length === 0) {
                alert('Ваша корзина пуста. Добавьте товары перед оформлением заказа.');
                return;
            }
            
            // Здесь обычно отправка данных на сервер
            alert('Заказ успешно оформлен! Спасибо за покупку.');
            cart.clearCart();
            window.location.href = 'index.html';
        });
    }
    
    // Адаптивное меню для мобильных устройств
    const burgerMenu = document.querySelector('.burger-menu');
    const nav = document.querySelector('.nav ul');
    
    if (burgerMenu && nav) {
        burgerMenu.addEventListener('click', function() {
            nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
        });
    }
});