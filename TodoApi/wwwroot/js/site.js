const uri = '/api/TodoItems';
const categoriesUri = '/api/ItemCategories';
let todos = [];
let categories = [];

function getItems() {
    fetch(uri)
        .then(response => response.json())
        .then(data => _displayItems(data))
        .catch(error => console.error('Unable to get items.', error));
}

function addItem() {
    const addNameTextbox = document.getElementById('add-name');
    const addCategorySelect = document.getElementById('add-category');

    const item = {
        isComplete: false,
        name: addNameTextbox.value.trim(),
        categoryId: addCategorySelect.value ? parseInt(addCategorySelect.value, 10) : null
    };

    fetch(uri, {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(item)
    })
        .then(response => response.json())
        .then(() => {
            getItems();
            addNameTextbox.value = '';
            addCategorySelect.value = '';
        })
        .catch(error => {
            console.error('Unable to add item.', error);
            alert(error.message);
        });
}

function deleteItem(id) {
    //console.log("delete function");
    // Отправляем запрос удаления на сервер
    fetch(uri + "/" + id, {
        method: "DELETE"
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Ошибка ${response.status} при удалении задачи`);
            }
            getItems();
        })
        .catch(error => console.error("Unable to delete item.", error));
}

function displayEditForm(id) {
    const item = todos.find(item => item.id === id);

    document.getElementById('edit-name').value = item.name;
    document.getElementById('edit-id').value = item.id;
    document.getElementById('edit-isComplete').checked = item.isComplete;

    const editCategorySelect = document.getElementById("edit-category");
    if (item.categoryId) {
        editCategorySelect.value = item.categoryId;
    }
    else {
        editCategorySelect.value = '';
    }

    document.getElementById('editForm').style.display = 'block';
}

function updateItem() {
    const itemId = document.getElementById('edit-id').value;
    const editCategorySelect = document.getElementById('edit-category');

    const item = {
        id: parseInt(itemId, 10),
        isComplete: document.getElementById('edit-isComplete').checked,
        name: document.getElementById('edit-name').value.trim(),
        categoryId: editCategorySelect.value ? parseInt(editCategorySelect.value, 10) : null
    };

    fetch(uri + '/' + itemId, {
        method: 'PUT',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(item)
    })
        .then(() => getItems())
        .catch(error => console.error('Unable to update item.', error));

    closeInput();

    return false;
}

function closeInput() {
    document.getElementById('editForm').style.display = 'none';
}

function _displayCount(itemCount) {
    const name = (itemCount === 1) ? 'to-do' : 'to-dos';

    // Находим элемент для вывода счёта
    const countElement = document.getElementById("counter");

    if (countElement) {
        countElement.textContent = `${itemCount} ${name}`;
    }
}

function _displayItems(data) {
    const tBody = document.getElementById('todos');
    tBody.innerHTML = '';

    _displayCount(data.length);

    const button = document.createElement('button');

    data.forEach(item => {
        let isCompleteCheckbox = document.createElement('input');
        isCompleteCheckbox.type = 'checkbox';
        isCompleteCheckbox.disabled = true;
        isCompleteCheckbox.checked = item.isComplete;

        let editButton = button.cloneNode(false);
        editButton.innerText = 'Edit';
        editButton.setAttribute('onclick', 'displayEditForm(' + item.id + ')');

        let deleteButton = button.cloneNode(false);
        deleteButton.innerText = 'Delete';
        deleteButton.setAttribute('onclick', 'deleteItem(' + item.id + ')');

        let tr = tBody.insertRow();

        let td1 = tr.insertCell(0);
        td1.appendChild(isCompleteCheckbox);

        let td2 = tr.insertCell(1);
        let textNode = document.createTextNode(item.name);
        td2.appendChild(textNode);

        let td3 = tr.insertCell(2);
        let categoryText = item.category ? item.category.title : "-";
        td3.appendChild(document.createTextNode(categoryText))

        let td4 = tr.insertCell(3);
        td4.appendChild(editButton);

        let td5 = tr.insertCell(4);
        td5.appendChild(deleteButton);
    });

    todos = data;
}

// Загружаем список категорий
function loadCategories() {
    fetch(categoriesUri)
        .then(response => response.json())
        .then(data => {
            categories = data;
            populateCategorySelects();
        })
        .catch(error => console.error('Unable to load categories.', error));
}

// Заполняем выпадающие списки в формах добавления и редактирования
function populateCategorySelects() {
    const addSelect = document.getElementById('add-category');
    const editSelect = document.getElementById('edit-category');
    const selects = [addSelect, editSelect];
    selects.forEach(select => {
        if (!select) return;
        select.innerHTML = ''; 

        // Добавляем опцию "Без категории"
        const noneOption = document.createElement('option');
        noneOption.value = '';
        noneOption.textContent = 'Без категории';
        select.appendChild(noneOption);

        // Добавляем категории
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.title;
            select.appendChild(option);
        });
    });
}

function addCategory() {
    const addTitleTextbox = document.getElementById('add-title');

    const item = {
        title: addTitleTextbox.value.trim(),
    };

    fetch(categoriesUri, {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(item)
    })
        .then(response => response.json())
        .then(() => {
            loadCategories();
            addTitleTextbox.value = '';
        })
        .catch(error => {
            console.error('Unable to add category.', error);
            alert(error.message);
        });
}