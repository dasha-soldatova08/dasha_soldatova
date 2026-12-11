function openMenu() {
    let menu = document.getElementById('navigation')
    let open = menu.classList.toggle('open')
    document.querySelector('.menu').setAttribute('aria-expanded', open)
    document.querySelector('.menu').setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню')
}

let saved = []
try {
    saved = JSON.parse(localStorage.getItem('loom-fabrics')) || []
    if (!Array.isArray(saved)) saved = []
} catch (error) {
    saved = []
}

function updateSaved() {
    let buttons = document.querySelectorAll('[data-save]')
    for (let button of buttons) {
        let selected = saved.includes(button.dataset.save)
        button.textContent = selected ? 'Убрать из избранного' : 'Сохранить'
        button.setAttribute('aria-pressed', selected)
    }
    let count = document.getElementById('favorite-count')
    if (count) count.textContent = 'Избранное · ' + saved.length
}

function saveFabric(name) {
    if (saved.includes(name)) {
        saved = saved.filter(item => item != name)
    } else {
        saved.push(name)
    }
    try {
        localStorage.setItem('loom-fabrics', JSON.stringify(saved))
    } catch (error) {
        showMessage('Сохранение недоступно', 'Браузер не разрешил сохранить данные. Выбор останется только до обновления страницы.')
    }
    updateSaved()
    if (currentFilter == 'saved') filterFabrics('saved')
}

let currentFilter = 'all'
function filterFabrics(type, button) {
    currentFilter = type
    let cards = document.querySelectorAll('.card')
    let count = 0
    for (let card of cards) {
        let show = type == 'all' || card.dataset.type == type
        if (type == 'saved') show = saved.includes(card.dataset.name)
        card.hidden = !show
        if (show) count++
    }
    document.getElementById('empty').hidden = count > 0
    for (let item of document.querySelectorAll('.filters button')) {
        item.classList.remove('active')
        item.setAttribute('aria-pressed', 'false')
    }
    if (button) {
        button.classList.add('active')
        button.setAttribute('aria-pressed', 'true')
    }
}

function showMessage(title, text) {
    document.getElementById('modal-title').textContent = title
    document.getElementById('modal-text').textContent = text
    document.getElementById('modal').showModal()
}

function sendMessage(event) {
    event.preventDefault()
    let form = event.target
    let name = form.elements.name.value.trim()
    let text = form.elements.message.value.trim()
    if (!form.checkValidity() || !name || !text) {
        showMessage('Проверьте заполнение формы', 'Укажите имя, почту в формате name@example.ru и ваш вопрос. Поля не должны состоять из пробелов.')
        return false
    }
    showMessage('Сообщение подготовлено', 'Сообщение заполнено. Это учебная форма: отправка на почту не подключена.')
    return false
}

function toggleAudio(button) {
    let audio = document.getElementById('audio')
    if (audio.paused) {
        audio.play().then(function () {
            button.textContent = 'Пауза'
        }).catch(function () {
            showMessage('Аудио недоступно', 'Не удалось воспроизвести запись.')
        })
    } else {
        audio.pause()
        button.textContent = 'Пуск'
    }
}

function seekAudio(value) {
    let audio = document.getElementById('audio')
    if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * value / 100
}

function muteAudio(button) {
    let audio = document.getElementById('audio')
    audio.muted = !audio.muted
    button.textContent = audio.muted ? 'Без звука' : 'Звук'
}

let audio = document.getElementById('audio')
if (audio) {
    audio.ontimeupdate = function () {
        let seconds = Math.floor(audio.currentTime)
        document.getElementById('audio-time').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
        if (audio.duration) document.getElementById('audio-seek').value = seconds / audio.duration * 100
    }
    audio.onended = function () {
        document.querySelector('.audio-row .button').textContent = 'Пуск'
    }
}

function playVideo(button) {
    let video = document.getElementById('loom-video')
    video.play().then(function () {
        button.hidden = true
    }).catch(function () {
        showMessage('Видео недоступно', 'Не удалось воспроизвести видео. Проверьте файл media/stanok.mp4.')
    })
}

updateSaved()
if (document.querySelector('.photo-grid')) baguetteBox.run('.photo-grid')

function openModel(event) {
    event.preventDefault()
    document.getElementById('model-object').src = 'media/stanok.glb'
    document.getElementById('model-view').showModal()
}
