document.addEventListener('DOMContentLoaded', function() {
    // Подсветка активной страницы в навигации
    highlightActiveNavLink();
    
    // Инициализация счетчиков на странице корзины
    initCartQuantityControls();
    
    // Инициализация формы оформления заказа
    initCheckoutForm();
    
    // Инициализация модальных окон
    initModals();
    
    // Инициализация аккордеона для страницы "Доставка и оплата"
    initDeliveryAccordion();
});

// Подсветка активной ссылки в навигации
function highlightActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.nav a');
    
    navLinks.forEach(link => {
        const linkPage = link.getAttribute('href');
        link.classList.remove('active');
        
        // Сравниваем текущую страницу с ссылкой
        if ((currentPage === '' || currentPage === 'index.html') && linkPage === 'index.html') {
            link.classList.add('active');
        } else if (currentPage === linkPage) {
            link.classList.add('active');
        }
    });
}

// Инициализация элементов управления количеством в корзине
function initCartQuantityControls() {
    const quantityControls = document.querySelectorAll('.quantity-control');
    
    quantityControls.forEach(control => {
        const minusBtn = control.querySelector('.quantity-minus');
        const plusBtn = control.querySelector('.quantity-plus');
        const quantityInput = control.querySelector('.quantity-input');
        
        if (minusBtn && plusBtn && quantityInput) {
            minusBtn.addEventListener('click', function() {
                let currentValue = parseInt(quantityInput.value);
                if (currentValue > 1) {
                    quantityInput.value = currentValue - 1;
                    updateCartItemTotal(control);
                }
            });
            
            plusBtn.addEventListener('click', function() {
                let currentValue = parseInt(quantityInput.value);
                quantityInput.value = currentValue + 1;
                updateCartItemTotal(control);
            });
            
            quantityInput.addEventListener('change', function() {
                if (this.value < 1) this.value = 1;
                updateCartItemTotal(control);
            });
        }
    });
}

// Обновление суммы для товара в корзине
function updateCartItemTotal(controlElement) {
    const priceElement = controlElement.closest('.cart-item').querySelector('.item-price');
    const totalElement = controlElement.closest('.cart-item').querySelector('.item-total');
    const quantityInput = controlElement.querySelector('.quantity-input');
    
    if (priceElement && totalElement && quantityInput) {
        const price = parseInt(priceElement.textContent.replace(' руб', '').replace(/\s/g, ''));
        const quantity = parseInt(quantityInput.value);
        const total = price * quantity;
        
        totalElement.textContent = `${total} руб`;
        
        // Обновляем общую сумму корзины
        updateCartTotal();
    }
}

// Обновление общей суммы в корзине
function updateCartTotal() {
    const cartItems = document.querySelectorAll('.cart-item');
    let cartTotal = 0;
    
    cartItems.forEach(item => {
        const totalElement = item.querySelector('.item-total');
        if (totalElement) {
            const itemTotal = parseInt(totalElement.textContent.replace(' руб', '').replace(/\s/g, ''));
            cartTotal += itemTotal;
        }
    });
    
    const cartTotalElement = document.getElementById('cart-total');
    if (cartTotalElement) {
        cartTotalElement.textContent = `${cartTotal} руб`;
    }
}

// Инициализация формы оформления заказа
function initCheckoutForm() {
    const checkoutForm = document.getElementById('checkout-form');
    
    if (checkoutForm) {
        // Валидация формы
        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Проверяем заполненность обязательных полей
            const requiredFields = this.querySelectorAll('[required]');
            let isValid = true;
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.style.borderColor = '#ff6b6b';
                    
                    // Убираем подсветку при исправлении
                    field.addEventListener('input', function() {
                        if (this.value.trim()) {
                            this.style.borderColor = '';
                        }
                    });
                } else {
                    field.style.borderColor = '';
                }
            });
            
            // Проверка согласия на обработку персональных данных
            const privacyCheckbox = this.querySelector('#privacy-agreement');
            if (privacyCheckbox && !privacyCheckbox.checked) {
                isValid = false;
                alert('Для оформления заказа необходимо согласие на обработку персональных данных');
            }
            
            if (isValid) {
                // Здесь обычно отправка формы на сервер
                alert('Заказ успешно оформлен! Мы свяжемся с вами в ближайшее время.');
                
                // Очищаем корзину
                if (typeof cart !== 'undefined') {
                    cart.clearCart();
                }
                
                // Перенаправляем на главную
                window.location.href = 'index.html';
            } else {
                alert('Пожалуйста, заполните все обязательные поля');
            }
        });
        
        // Обработка выбора способа доставки
        const deliveryOptions = checkoutForm.querySelectorAll('input[name="delivery"]');
        const deliveryAddressFields = document.getElementById('delivery-address-fields');
        
        if (deliveryOptions.length > 0 && deliveryAddressFields) {
            deliveryOptions.forEach(option => {
                option.addEventListener('change', function() {
                    if (this.value === 'courier') {
                        deliveryAddressFields.style.display = 'block';
                    } else {
                        deliveryAddressFields.style.display = 'none';
                    }
                });
            });
        }
    }
}


// Инициализация аккордеона для страницы "Доставка и оплата"
function initDeliveryAccordion() {
    const accordionItems = document.querySelectorAll('.accordion-item');
    
    if (accordionItems.length > 0) {
        accordionItems.forEach(item => {
            const header = item.querySelector('.accordion-header');
            
            if (header) {
                header.addEventListener('click', function() {
                    // Закрываем все открытые элементы
                    accordionItems.forEach(otherItem => {
                        if (otherItem !== item && otherItem.classList.contains('active')) {
                            otherItem.classList.remove('active');
                            const otherContent = otherItem.querySelector('.accordion-content');
                            if (otherContent) {
                                otherContent.style.maxHeight = null;
                            }
                        }
                    });
                    
                    // Переключаем текущий элемент
                    item.classList.toggle('active');
                    const content = item.querySelector('.accordion-content');
                    
                    if (content) {
                        if (item.classList.contains('active')) {
                            content.style.maxHeight = content.scrollHeight + 'px';
                        } else {
                            content.style.maxHeight = null;
                        }
                    }
                });
            }
        });
    }
}

// Утилита для форматирования цены
function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' руб';
}