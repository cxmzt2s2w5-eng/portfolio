const themeBtn = document.querySelector('#theme-btn');
const searchInput = document.querySelector('#search');
const filters = document.querySelector('#filters');
const cards = document.querySelector('#cards');
const workCount = document.querySelector('#work-count');
const emptyText = document.querySelector('#empty');
const hint = document.querySelector('#hint');
const modal = document.querySelector('#modal');

const hintDefault = hint.textContent;
let currentFilter = 'all';

// показывает только те карточки, что подходят и под фильтр, и под поиск
function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    let visible = 0;
    for (const card of cards.children) {
        const matchCategory = currentFilter === 'all' || card.dataset.category === currentFilter;
        const matchSearch = card.dataset.title.toLowerCase().includes(query);
        if (matchCategory && matchSearch) {
            card.classList.remove('hidden');
            visible++;
        } else {
            card.classList.add('hidden');
        }
    }
    workCount.textContent = cards.children.length;
    if (visible === 0) {
        emptyText.classList.remove('hidden');
    } else {
        emptyText.classList.add('hidden');
    }
}

function showMessage(element, text, ok) {
    element.textContent = text;
    element.classList.remove('hidden', 'msg-ok', 'msg-error');
    element.classList.add(ok ? 'msg-ok' : 'msg-error');
}

// 1. тема светлая / тёмная
themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    if (document.body.classList.contains('dark')) {
        themeBtn.textContent = 'Светлая тема';
    } else {
        themeBtn.textContent = 'Тёмная тема';
    }
});

// 2. живой поиск и фильтры по категориям
searchInput.addEventListener('input', applyFilters);

filters.addEventListener('click', (event) => {
    const button = event.target.closest('.filter');
    if (!button) {
        return;
    }
    for (const item of filters.children) {
        item.classList.remove('active');
    }
    button.classList.add('active');
    currentFilter = button.dataset.filter;
    applyFilters();
});

// 3. удаление карточки и открытие окна (один обработчик на весь список)
cards.addEventListener('click', (event) => {
    const card = event.target.closest('.card');
    if (!card) {
        return;
    }
    if (event.target.closest('.btn-delete')) {
        card.remove();
        applyFilters();
        return;
    }
    if (event.target.closest('a')) {
        return;
    }
    document.querySelector('#modal-img').src = card.querySelector('img').src;
    document.querySelector('#modal-img').alt = card.querySelector('img').alt;
    document.querySelector('#modal-title').textContent = card.dataset.title;
    document.querySelector('#modal-tag').textContent = card.dataset.category;
    document.querySelector('#modal-desc').textContent = card.dataset.desc;
    modal.classList.remove('hidden');
});

// подсказка с описанием при наведении
cards.addEventListener('mouseover', (event) => {
    const card = event.target.closest('.card');
    for (const item of cards.children) {
        item.classList.remove('active-card');
    }
    if (card) {
        card.classList.add('active-card');
        hint.textContent = card.dataset.desc;
    }
});
cards.addEventListener('mouseleave', () => {
    for (const item of cards.children) {
        item.classList.remove('active-card');
    }
    hint.textContent = hintDefault;
});

// 4. добавление новой работы
const workForm = document.querySelector('#work-form');
const workMsg = document.querySelector('#work-msg');
const workTitle = document.querySelector('#work-title');
const workDesc = document.querySelector('#work-desc');
const workCategory = document.querySelector('#work-category');

workForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const title = workTitle.value.trim();
    if (title.length < 3) {
        workTitle.classList.add('invalid');
        showMessage(workMsg, 'Введите название работы, минимум 3 символа.', false);
        return;
    }
    workTitle.classList.remove('invalid');

    const description = workDesc.value.trim() || 'Описание пока не добавлено.';
    const category = workCategory.value;

    const card = document.createElement('article');
    card.classList.add('card');
    card.dataset.category = category;
    card.dataset.title = title;
    card.dataset.desc = description;

    const img = document.createElement('img');
    img.src = 'assets/images/new-work.webp';
    img.alt = 'Обложка работы «' + title + '»';
    img.width = 640;
    img.height = 400;
    img.loading = 'lazy';

    const body = document.createElement('div');
    body.classList.add('card-body');

    const name = document.createElement('h3');
    name.textContent = title;

    const tag = document.createElement('p');
    tag.classList.add('tag');
    tag.textContent = category;

    const del = document.createElement('button');
    del.type = 'button';
    del.classList.add('btn', 'btn-danger', 'btn-delete');
    del.textContent = 'Удалить';

    body.append(name, tag, del);
    card.append(img, body);
    cards.append(card);

    workForm.reset();
    applyFilters();
    showMessage(workMsg, 'Работа «' + title + '» добавлена.', true);
});

// 5. таблица: выделение строки, статус и удаление строки
const table = document.querySelector('#skills-table');

table.addEventListener('click', (event) => {
    const row = event.target.closest('tbody tr');
    if (!row) {
        return;
    }
    if (event.target.closest('.btn-row-delete')) {
        row.remove();
        return;
    }
    const statusBtn = event.target.closest('.btn-status');
    if (statusBtn) {
        statusBtn.classList.toggle('status-off');
        if (statusBtn.classList.contains('status-off')) {
            statusBtn.textContent = 'Повторить';
        } else {
            statusBtn.textContent = 'Изучено';
        }
        return;
    }
    row.classList.toggle('selected');
});

// 6. форма обратной связи
const contactForm = document.querySelector('#contact-form');
const cName = document.querySelector('#c-name');
const cEmail = document.querySelector('#c-email');
const cRate = document.querySelector('#c-rate');
const cText = document.querySelector('#c-text');
const cAgree = document.querySelector('#c-agree');
const cSend = document.querySelector('#c-send');
const cMsg = document.querySelector('#c-msg');

// кнопка "Отправить" доступна, только когда обязательные поля заполнены
function checkFilled() {
    const filled = cName.value.trim() !== '' && cEmail.value.trim() !== '' &&
        cText.value.trim() !== '' && cAgree.checked;
    cSend.disabled = !filled;
}

contactForm.addEventListener('input', checkFilled);
contactForm.addEventListener('change', checkFilled);

contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    for (const field of [cName, cEmail, cRate, cText]) {
        field.classList.remove('invalid');
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cEmail.value.trim());
    const rate = cRate.value.trim();

    if (cName.value.trim().length < 2) {
        cName.classList.add('invalid');
        showMessage(cMsg, 'Имя должно быть не короче 2 символов.', false);
    } else if (!emailOk) {
        cEmail.classList.add('invalid');
        showMessage(cMsg, 'Введите email в формате name@mail.ru.', false);
    } else if (rate !== '' && (Number(rate) < 1 || Number(rate) > 10)) {
        cRate.classList.add('invalid');
        showMessage(cMsg, 'Оценка должна быть числом от 1 до 10.', false);
    } else if (cText.value.trim().length < 10) {
        cText.classList.add('invalid');
        showMessage(cMsg, 'Сообщение слишком короткое, напишите хотя бы 10 символов.', false);
    } else {
        showMessage(cMsg, 'Спасибо, ' + cName.value.trim() + '! Сообщение отправлено.', true);
        contactForm.reset();
        checkFilled();
    }
});

// окно закрывается кнопкой, кликом по фону или клавишей Escape
document.querySelector('#modal-close').addEventListener('click', () => {
    modal.classList.add('hidden');
});
modal.addEventListener('click', (event) => {
    if (event.target === modal) {
        modal.classList.add('hidden');
    }
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        modal.classList.add('hidden');
    }
});
