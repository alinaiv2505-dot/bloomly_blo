document.addEventListener('DOMContentLoaded', () => {
    const cartModal = document.getElementById('cartModal');
    const cartItemsEl = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    const cartCountEl = document.getElementById('cartCount');

    let cart = JSON.parse(localStorage.getItem('bookCornerCart')) || [];

    function updateUI() {
        const count = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
        if (cartCountEl) cartCountEl.textContent = count;

        if (cartItemsEl) {
            if (cart.length === 0) {
                cartItemsEl.innerHTML = '<p class="cart-empty">Корзина пуста</p>';
                if (cartTotalEl) cartTotalEl.textContent = '0';
                return;
            }
            
            let html = '';
            let total = 0;
            cart.forEach((item, index) => {
                const price = Number(item.price) || 0;
                const qty = Number(item.qty) || 1;
                total += price * qty;
                html += `
                    <div class="cart-item">
                        <div class="cart-item-info">
                            <h4>${item.title}</h4>
                            <p>${price} ₽ × ${qty}</p>
                        </div>
                        <div class="cart-controls">
                            <button onclick="changeQty(${index}, -1)">−</button>
                            <span>${qty}</span>
                            <button onclick="changeQty(${index}, 1)">+</button>
                        </div>
                    </div>`;
            });
            cartItemsEl.innerHTML = html;
            if (cartTotalEl) cartTotalEl.textContent = total;
        }
    }

    function saveCart() {
        localStorage.setItem('bookCornerCart', JSON.stringify(cart));
        updateUI();
    }

    window.changeQty = function(index, delta) {
        if (!cart[index]) return;
        cart[index].qty = (Number(cart[index].qty) || 1) + delta;
        if (cart[index].qty <= 0) cart.splice(index, 1);
        saveCart();
    };

    document.getElementById('openCartBtn')?.addEventListener('click', () => {
        cartModal?.classList.add('open');
        updateUI();
    });
    document.getElementById('closeCartBtn')?.addEventListener('click', () => cartModal?.classList.remove('open'));
    document.getElementById('cartOverlay')?.addEventListener('click', () => cartModal?.classList.remove('open'));

    document.getElementById('addToCart')?.addEventListener('click', function() {
        const id = this.dataset.id;
        const title = this.dataset.title;
        const price = Number(this.dataset.price) || 0;
        
        const existing = cart.find(item => item.id === id);
        if (existing) {
            existing.qty = (Number(existing.qty) || 0) + 1;
        } else {
            cart.push({ id, title, price, qty: 1 });
        }
        saveCart();
        alert(`"${title}" добавлена в корзину!`);
    });

    document.getElementById('checkoutBtn')?.addEventListener('click', () => {
        if (cart.length === 0) return alert('Корзина пуста!');
        if (confirm('Оформить заказ?')) {
            cart = [];
            saveCart();
            cartModal?.classList.remove('open');
            alert('Спасибо за заказ!');
        }
    });

    const burger = document.getElementById('burgerMenu');
    const navMenu = document.getElementById('navMenu');
    
    if (burger && navMenu) {
        burger.addEventListener('click', () => {
            burger.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });

        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                burger.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth >= 768 && navMenu.classList.contains('active')) {
                burger.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    let current = 0;
    let interval;

    function showSlide(idx) {
        slides.forEach(s => s.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        slides[idx].classList.add('active');
        dots[idx]?.classList.add('active');
        current = idx;
    }

    function next() { showSlide((current + 1) % slides.length); }
    function prev() { showSlide((current - 1 + slides.length) % slides.length); }
    function resetInterval() { clearInterval(interval); }

    document.querySelector('.slider-btn.prev')?.addEventListener('click', () => { prev();
        resetInterval(); });
    document.querySelector('.slider-btn.next')?.addEventListener('click', () => { next(); 
        resetInterval(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { showSlide(i); resetInterval(); }));
    
    const wrapper = document.querySelector('.slider-wrapper');
    wrapper?.addEventListener('mouseenter', () => clearInterval(interval));
    wrapper?.addEventListener('mouseleave', resetInterval);
    resetInterval();

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
            this.classList.add('active');
            document.getElementById(this.dataset.tab)?.classList.add('active');
        });
    });

    document.getElementById('downloadExcerpt')?.addEventListener('click', function(e) {
        e.preventDefault();
        const original = this.innerHTML;
        this.innerHTML = 'Загрузка...';
        this.disabled = true;
        setTimeout(() => {
            alert('Фрагмент успешно скачан!');
            this.innerHTML = original;
            this.disabled = false;
        }, 1200);
    });

    updateUI();
});
// calendar.js - Модуль календаря для выбора даты доставки

class DeliveryCalendar {
    constructor() {
        this.currentDate = new Date();
        this.selectedDate = null;
        this.monthNames = [
            'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
            'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
        ];
        this.dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        
        this.init();
    }
    
    init() {
        this.cacheDOM();
        this.bindEvents();
        this.renderCalendar();
    }
    
    cacheDOM() {
        this.monthYearEl = document.getElementById('monthYear');
        this.calendarDaysEl = document.getElementById('calendarDays');
        this.prevMonthBtn = document.getElementById('prevMonth');
        this.nextMonthBtn = document.getElementById('nextMonth');
        this.selectedDateInfo = document.getElementById('selectedDateInfo');
        this.selectedDateText = document.getElementById('selectedDateText');
        this.selectedDeliveryDateInput = document.getElementById('selectedDeliveryDate');
    }
    
    bindEvents() {
        this.prevMonthBtn.addEventListener('click', () => this.changeMonth(-1));
        this.nextMonthBtn.addEventListener('click', () => this.changeMonth(1));
    }
    
    changeMonth(delta) {
        this.currentDate.setMonth(this.currentDate.getMonth() + delta);
        this.renderCalendar();
    }
    
    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        // Обновляем заголовок
        this.monthYearEl.textContent = `${this.monthNames[month]} ${year}`;
        
        // Очищаем календарь
        this.calendarDaysEl.innerHTML = '';
        
        // Получаем первый день месяца и количество дней
        const firstDayOfMonth = new Date(year, month, 1);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        // Корректируем день недели (0 - воскресенье, делаем 0 - понедельник)
        let startingDay = firstDayOfMonth.getDay() - 1;
        if (startingDay === -1) startingDay = 6;
        
        // Добавляем пустые ячейки для дней предыдущего месяца
        for (let i = 0; i < startingDay; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day empty';
            this.calendarDaysEl.appendChild(emptyDay);
        }
        
        // Добавляем дни месяца
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day';
            dayEl.textContent = day;
            
            // Проверяем, является ли дата прошедшей
            if (date < today) {
                dayEl.classList.add('disabled');
            } else {
                // Проверяем, является ли дата выбранной
                if (this.selectedDate && 
                    date.getDate() === this.selectedDate.getDate() &&
                    date.getMonth() === this.selectedDate.getMonth() &&
                    date.getFullYear() === this.selectedDate.getFullYear()) {
                    dayEl.classList.add('selected');
                }
                
                // Добавляем обработчик клика
                dayEl.addEventListener('click', () => this.selectDate(date));
                
                // Подсвечиваем выходные
                const dayOfWeek = date.getDay();
                if (dayOfWeek === 0 || dayOfWeek === 6) {
                    dayEl.classList.add('weekend');
                }
            }
            
            this.calendarDaysEl.appendChild(dayEl);
        }
    }
    
    selectDate(date) {
        this.selectedDate = date;
        
        // Форматируем дату для отображения
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            weekday: 'long'
        };
        const formattedDate = date.toLocaleDateString('ru-RU', options);
        
        // Показываем информацию о выбранной дате
        this.selectedDateText.textContent = formattedDate;
        this.selectedDateInfo.style.display = 'block';
        
        // Сохраняем дату в скрытом поле
        this.selectedDeliveryDateInput.value = date.toISOString().split('T')[0];
        
        // Перерисовываем календарь для обновления выделенной даты
        this.renderCalendar();
        
        // Добавляем визуальную обратную связь
        this.selectedDateInfo.classList.add('date-selected-animation');
        setTimeout(() => {
            this.selectedDateInfo.classList.remove('date-selected-animation');
        }, 300);
    }
    
    getSelectedDate() {
        return this.selectedDate;
    }
    
    clearSelection() {
        this.selectedDate = null;
        this.selectedDateInfo.style.display = 'none';
        this.selectedDeliveryDateInput.value = '';
        this.renderCalendar();
    }
}

// Инициализация календаря при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // Проверяем, существует ли элемент календаря на странице
    if (document.getElementById('calendarDays')) {
        window.deliveryCalendar = new DeliveryCalendar();
        
        // Устанавливаем минимальную дату - сегодня + 1 день
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        window.deliveryCalendar.currentDate = tomorrow;
        window.deliveryCalendar.renderCalendar();
        
        console.log('Календарь доставки инициализирован');
    }
});

// Экспортируем класс для использования в других модулях
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DeliveryCalendar;
}
// Обновите обработчик кнопки "Добавить в корзину"

if (addToCartBtn) {
    addToCartBtn.addEventListener('click', function() {
        // ПРОВЕРКА: Выбрана ли дата?
        if (!window.SELECTED_DELIVERY_DATE) {
            alert('Пожалуйста, выберите дату доставки в календаре!');
            document.querySelector('.calendar-container').style.border = "2px solid red";
            setTimeout(() => {
                document.querySelector('.calendar-container').style.border = "none";
            }, 1000);
            return;
        }
        
        // ПРОВЕРКА: Выбрано ли время?
        if (!window.SELECTED_DELIVERY_TIME) {
            alert('Пожалуйста, выберите время доставки!');
            const timeSection = document.getElementById('deliveryTimeSection');
            timeSection.style.border = "2px solid red";
            setTimeout(() => {
                timeSection.style.border = "none";
            }, 1000);
            timeSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // Получаем данные товара
        const product = {
            id: this.dataset.id,
            title: this.dataset.title,
            price: parseInt(this.dataset.price),
            image: './img/монобукет альстромерий.png',
            deliveryDate: window.SELECTED_DELIVERY_DATE,
            deliveryTime: window.SELECTED_DELIVERY_TIME
        };

        // Добавляем в корзину
        cart.push(product);
        updateCartUI();
        
        // Открываем корзину
        document.getElementById('cartModal').classList.add('active');
    });
}

// Обновите функцию отрисовки корзины
function updateCartUI() {
    cartItemsContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="cart-empty">Корзина пуста</p>';
    } else {
        cart.forEach((item, index) => {
            total += item.price;
            
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            
            // Форматируем информацию о доставке
            const deliveryInfo = item.deliveryDate && item.deliveryTime 
                ? `${item.deliveryDate}, ${item.deliveryTime}`
                : 'Дата и время не выбраны';
            
            itemEl.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.title}</h4>
                    <p class="cart-item-price">${item.price} ₽</p>
                    <p class="cart-item-delivery">
                        <span class="delivery-icon">🚚</span>
                        <span class="delivery-label">Доставка:</span><br>
                        <strong>${deliveryInfo}</strong>
                    </p>
                </div>
                <button class="remove-item" data-index="${index}">✕</button>
            `;
            
            cartItemsContainer.appendChild(itemEl);
        });
    }

    cartTotalEl.textContent = total;
    updateCartCount();
}
