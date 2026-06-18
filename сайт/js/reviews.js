document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. СЛАЙДЕР НА ГЛАВНОЙ СТРАНИЦЕ
    // ==========================================
    const slides = document.querySelectorAll('.slide');
    let currentSlide = 0;
    let slideInterval;

    if (slides.length > 0) {
        function showSlide(index) {
            slides.forEach((slide, i) => {
                slide.classList.remove('active');
                if (i === index) slide.classList.add('active');
            });
        }

        function nextSlide() {
            currentSlide = (currentSlide + 1) % slides.length;
            showSlide(currentSlide);
        }

        function prevSlide() {
            currentSlide = (currentSlide - 1 + slides.length) % slides.length;
            showSlide(currentSlide);
        }

        // Запуск автопрокрутки
        function startSlider() {
            slideInterval = setInterval(nextSlide, 5000); // Каждые 5 секунд
        }

        function stopSlider() {
            clearInterval(slideInterval);
        }

        // Привязка кнопок (если они есть в HTML)
        const prevBtn = document.querySelector('.slider-btn.prev');
        const nextBtn = document.querySelector('.slider-btn.next');

        if (prevBtn) prevBtn.addEventListener('click', () => {
            stopSlider();
            prevSlide();
            startSlider();
        });

        if (nextBtn) nextBtn.addEventListener('click', () => {
            stopSlider();
            nextSlide();
            startSlider();
        });

        // Остановка при наведении мыши
        const sliderContainer = document.querySelector('.slider-container');
        if (sliderContainer) {
            sliderContainer.addEventListener('mouseenter', stopSlider);
            sliderContainer.addEventListener('mouseleave', startSlider);
        }

        startSlider();
    }

    // ==========================================
    // 2. МОБИЛЬНОЕ МЕНЮ (БУРГЕР)
    // ==========================================
    const burgerBtn = document.getElementById('burgerBtn');
    const navMenu = document.getElementById('navMenu');

    if (burgerBtn && navMenu) {
        burgerBtn.addEventListener('click', () => {
            burgerBtn.classList.toggle('active');
            navMenu.classList.toggle('active');
            
            // Блокировка прокрутки фона при открытом меню
            if (navMenu.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });

        // Закрытие меню при клике на ссылку
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                burgerBtn.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    // ==========================================
    // 3. КОРЗИНА ТОВАРОВ
    // ==========================================
    
    // Загрузка корзины из LocalStorage или создание пустой
    let cart = JSON.parse(localStorage.getItem('bloomlyCart')) || [];

    const cartModal = document.getElementById('cartModal');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartClose = document.getElementById('cartClose');
    const cartItemsEl = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    const cartCountEls = document.querySelectorAll('.cart-count');
    const checkoutBtn = document.getElementById('checkoutBtn');

    // Функция обновления счетчика в шапке
    function updateCartCount() {
        const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
        cartCountEls.forEach(el => el.textContent = totalCount);
    }

    // Сохранение корзины в память браузера
    function saveCart() {
        localStorage.setItem('bloomlyCart', JSON.stringify(cart));
        updateCartCount();
    }

    // Отрисовка содержимого корзины
    function renderCart() {
        if (!cartItemsEl || !cartTotalEl) return;

        if (cart.length === 0) {
            cartItemsEl.innerHTML = '<p class="cart-empty">Корзина пуста 🌿</p>';
            cartTotalEl.textContent = '0 ₽';
            return;
        }

        let html = '';
        let total = 0;

        cart.forEach(item => {
            const itemTotal = item.price * item.qty;
            total += itemTotal;

            html += `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.title}" class="cart-item-img">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.title}</div>
                        <div class="cart-item-price">${item.price.toLocaleString()} ₽ × ${item.qty}</div>
                    </div>
                    <div class="cart-item-controls">
                        <button class="cart-qty-btn minus" data-id="${item.id}">−</button>
                        <span class="cart-qty">${item.qty}</span>
                        <button class="cart-qty-btn plus" data-id="${item.id}">+</button>
                        <button class="cart-remove" data-id="${item.id}" aria-label="Удалить">×</button>
                    </div>
                </div>
            `;
        });

        cartItemsEl.innerHTML = html;
        cartTotalEl.textContent = `${total.toLocaleString()} ₽`;
        
        attachCartEvents(); // Привязываем события к новым кнопкам
    }

    // Открытие/Закрытие корзины
    function openCart() {
        if (cartModal) {
            renderCart();
            cartModal.classList.add('open');
            cartModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeCart() {
        if (cartModal) {
            cartModal.classList.remove('open');
            cartModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    }

    // Слушатели событий для открытия/закрытия
    const cartTriggers = [
        document.getElementById('cartTrigger'),
        document.getElementById('cartTriggerMobile')
    ];

    cartTriggers.forEach(trigger => {
        if (trigger) trigger.addEventListener('click', (e) => {
            e.preventDefault();
            // Если открыто мобильное меню, закрываем его перед открытием корзины
            if (navMenu && navMenu.classList.contains('active')) {
                burgerBtn.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
            openCart();
        });
    });

    if (cartClose) cartClose.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
    
    // Закрытие по ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && cartModal && cartModal.classList.contains('open')) {
            closeCart();
        }
    });

    // Добавление товара в корзину
    window.addToCart = function(id, title, price, image) {
        const existingItem = cart.find(item => item.id === id);
        
        if (existingItem) {
            existingItem.qty++;
        } else {
            cart.push({
                id: id,
                title: title,
                price: price,
                image: image,
                qty: 1
            });
        }
        
        saveCart();
        renderCart();
        
        // Если корзина закрыта, можно показать уведомление (опционально)
        // alert(`Товар "${title}" добавлен в корзину!`); 
    };

    // Обработка кнопок внутри корзины (+, -, удалить)
    function attachCartEvents() {
        // Удаление
        document.querySelectorAll('.cart-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                cart = cart.filter(item => item.id !== id);
                saveCart();
                renderCart();
            });
        });

        // Плюс
        document.querySelectorAll('.cart-qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const item = cart.find(i => i.id === id);
                if (item) {
                    item.qty++;
                    saveCart();
                    renderCart();
                }
            });
        });

        // Минус
        document.querySelectorAll('.cart-qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const item = cart.find(i => i.id === id);
                if (item) {
                    if (item.qty > 1) {
                        item.qty--;
                    } else {
                        cart = cart.filter(i => i.id !== id);
                    }
                    saveCart();
                    renderCart();
                }
            });
        });
    }

    // Оформление заказа
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert('Ваша корзина пуста!');
                return;
            }
            const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
            alert(`Спасибо за заказ!\n\nСумма: ${total.toLocaleString()} ₽\nМенеджер свяжется с вами.`);
            
            cart = [];
            saveCart();
            renderCart();
            closeCart();
        });
    }

    // ==========================================
    // 4. КНОПКИ "В КОРЗИНУ" НА ГЛАВНОЙ (КАРТОЧКИ)
    // ==========================================
    // Ищем все кнопки с классом .btn-cart на странице
    const addToCartButtons = document.querySelectorAll('.btn-cart');
    
    addToCartButtons.forEach((btn, index) => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Находим родительскую карточку
            const card = this.closest('.book-card');
            if (!card) return;

            // Извлекаем данные из карточки
            const title = card.querySelector('.book-title').textContent;
            
            // Цена может быть в разных форматах, пытаемся найти элемент с ценой
            // В вашем HTML цена лежит в div.price1 внутри div.price
            const priceElement = card.querySelector('.price1');
            let price = 0;
            
            if (priceElement) {
                // Удаляем всё кроме цифр и преобразуем в число
                // Пример: "Стоимость: 4 500р" -> 4500
                const priceText = priceElement.textContent.replace(/\D/g, '');
                price = parseInt(priceText, 10);
            }

            const image = card.querySelector('.book-cover').src;
            
            // Генерируем уникальный ID на основе индекса или названия (для простоты используем индекс+timestamp)
            // В реальном проекте ID должен приходить с сервера
            const productId = index + 1000; 

            if (title && price) {
                window.addToCart(productId, title, price, image);
                
                // Визуальный эффект нажатия
                const originalText = this.textContent;
                this.textContent = '✓ Добавлено';
                this.style.backgroundColor = '#473731';
                setTimeout(() => {
                    this.textContent = originalText;
                    this.style.backgroundColor = '';
                }, 1000);
            } else {
                console.error('Не удалось получить цену или название товара');
            }
        });
    });

    // ==========================================
    // 5. ДИНАМИЧЕСКИЙ ГОД В ПОДВАЛЕ
    // ==========================================
    const yearSpan = document.querySelector('.current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // Инициализация счетчика при загрузке страницы
    updateCartCount();
});