// Отримуємо посилання на DOM-елементи. Це спрацює, оскільки скрипт підключений перед </body>.
const gridContainer = document.querySelector('.activity-grid');
const switchButtons = document.querySelectorAll('.switch-btn');
let currentData = [];
let currentTimeframe = 'weekly'; // Активний період за замовчуванням

// Функція для генерації розмітки картки
const createActivityCard = (activity, timeframe) => {
    const { title, timeframes } = activity;
    
    // Перевірка, щоб уникнути помилок, якщо дані для періоду відсутні
    if (!timeframes[timeframe]) {
        console.warn(`No data for ${title} in ${timeframe} timeframe.`);
        return document.createElement('div');
    }
    
    const { current, previous } = timeframes[timeframe];
    
    // Визначення тексту "Previous" залежно від періоду
    let previousText = (timeframe === 'daily') ? 'Yesterday' : 'Last Week';
    
    // Створення елемента картки
    const card = document.createElement('div');
    card.classList.add('activity-card-container');
    card.setAttribute('data-activity', title); 
    
    card.innerHTML = `
        <div class="activity-content">
            <div class="header">
                <h2 class="activity-title">${title}</h2>
                <button class="ellipsis-btn">...</button>
            </div>
            <div class="time-info">
                <p class="current-time">${current}hrs</p>
                <p class="previous-time">${previousText} - ${previous}hrs</p>
            </div>
        </div>
    `;
    
    return card;
};

// Функція для відображення всіх карток
const renderCards = (data, timeframe) => {
    gridContainer.innerHTML = ''; // Очищаємо контейнер
    data.forEach(activity => {
        const card = createActivityCard(activity, timeframe);
        gridContainer.appendChild(card);
    });
};

// Функція для завантаження даних
const fetchData = async () => {
    try {
        const response = await fetch('data.json');
        
        // Перевірка HTTP статусу
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}. Make sure you are using Live Server.`);
        }
        
        currentData = await response.json();
        
        // Початкове відображення
        renderCards(currentData, currentTimeframe);
        
    } catch (error) {
        console.error("Error fetching or processing data:", error);
        gridContainer.innerHTML = '<p style="color:red;padding-top:20px;grid-column:1/-1;">Error loading data. Check console (F12) for details. (Tip: Use Live Server)</p>';
    }
};

// Функція для обробки перемикання періоду
const handleTimeframeSwitch = (event) => {
    const newTimeframe = event.target.dataset.timeframe;
    
    if (newTimeframe && newTimeframe !== currentTimeframe) {
        // Оновлюємо активний стан кнопок
        switchButtons.forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        
        // Оновлюємо дані та відображення
        currentTimeframe = newTimeframe;
        renderCards(currentData, currentTimeframe);
    }
};

// Додавання обробників подій до кнопок перемикання
switchButtons.forEach(button => {
    button.addEventListener('click', handleTimeframeSwitch);
});

// Запускаємо завантаження даних при завантаженні сторінки
fetchData();