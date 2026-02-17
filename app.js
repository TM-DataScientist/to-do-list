// TODOアプリケーション
class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.editingId = null;

        // DOM要素の取得
        this.todoForm = document.getElementById('todo-form');
        this.todoInput = document.getElementById('todo-input');
        this.todoList = document.getElementById('todo-list');
        this.emptyState = document.getElementById('empty-state');
        this.filterButtons = document.querySelectorAll('.filter-btn');

        // 初期化
        this.init();
    }

    init() {
        // ローカルストレージからデータを読み込み
        this.loadTodos();

        // イベントリスナーの設定
        this.todoForm.addEventListener('submit', (e) => this.handleSubmit(e));

        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilterClick(e));
        });

        // 初回レンダリング
        this.renderTodos();
    }

    // ローカルストレージからTODOを読み込み
    loadTodos() {
        try {
            const stored = localStorage.getItem('todos');
            this.todos = stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('データの読み込みに失敗しました:', error);
            this.todos = [];
        }
    }

    // ローカルストレージにTODOを保存
    saveTodos() {
        try {
            localStorage.setItem('todos', JSON.stringify(this.todos));
        } catch (error) {
            console.error('データの保存に失敗しました:', error);
        }
    }

    // 新しいTODOを追加
    addTodo(text) {
        const todo = {
            id: Date.now(),
            text: text.trim(),
            completed: false
        };

        this.todos.unshift(todo);
        this.saveTodos();
        this.renderTodos();
    }

    // TODOを削除
    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.saveTodos();
        this.renderTodos();
    }

    // 完了状態を切り替え
    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderTodos();
        }
    }

    // TODOを編集
    editTodo(id, newText) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo && newText.trim()) {
            todo.text = newText.trim();
            this.saveTodos();
            this.renderTodos();
        }
    }

    // TODOをフィルタリング
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }

    // TODOリストを描画
    renderTodos() {
        const filteredTodos = this.getFilteredTodos();

        // リストをクリア
        this.todoList.innerHTML = '';

        // 空の状態を表示/非表示
        if (filteredTodos.length === 0) {
            this.emptyState.classList.add('show');
        } else {
            this.emptyState.classList.remove('show');
        }

        // 各TODOアイテムを描画
        filteredTodos.forEach(todo => {
            const li = this.createTodoElement(todo);
            this.todoList.appendChild(li);
        });
    }

    // TODOアイテムのDOM要素を作成
    createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        // チェックボックス
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = todo.completed;
        checkbox.addEventListener('change', () => this.toggleTodo(todo.id));

        // テキスト
        const textSpan = document.createElement('span');
        textSpan.className = 'todo-text';
        textSpan.textContent = todo.text;
        textSpan.addEventListener('dblclick', () => this.startEdit(todo.id));

        // 編集入力フィールド
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'todo-edit-input hidden';
        editInput.value = todo.text;

        // 編集入力のイベント
        editInput.addEventListener('blur', () => this.finishEdit(todo.id, editInput.value));
        editInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                editInput.blur();
            } else if (e.key === 'Escape') {
                this.cancelEdit();
            }
        });

        // アクションボタンコンテナ
        const actions = document.createElement('div');
        actions.className = 'todo-actions';

        // 編集ボタン
        const editBtn = document.createElement('button');
        editBtn.className = 'btn-icon btn-edit';
        editBtn.innerHTML = '✏️';
        editBtn.title = '編集';
        editBtn.addEventListener('click', () => this.startEdit(todo.id));

        // 削除ボタン
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-icon btn-delete';
        deleteBtn.innerHTML = '🗑️';
        deleteBtn.title = '削除';
        deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(textSpan);
        li.appendChild(editInput);
        li.appendChild(actions);

        return li;
    }

    // 編集モードを開始
    startEdit(id) {
        if (this.editingId !== null) {
            this.cancelEdit();
        }

        this.editingId = id;
        const li = this.todoList.querySelector(`[data-id="${id}"]`);
        if (li) {
            const textSpan = li.querySelector('.todo-text');
            const editInput = li.querySelector('.todo-edit-input');

            textSpan.classList.add('editing');
            editInput.classList.remove('hidden');
            editInput.focus();
            editInput.select();
        }
    }

    // 編集を完了
    finishEdit(id, newText) {
        if (this.editingId === id) {
            if (newText.trim()) {
                this.editTodo(id, newText);
            } else {
                this.cancelEdit();
            }
            this.editingId = null;
        }
    }

    // 編集をキャンセル
    cancelEdit() {
        if (this.editingId !== null) {
            this.renderTodos();
            this.editingId = null;
        }
    }

    // フォーム送信のハンドラ
    handleSubmit(e) {
        e.preventDefault();

        const text = this.todoInput.value.trim();
        if (text) {
            this.addTodo(text);
            this.todoInput.value = '';
            this.todoInput.focus();
        }
    }

    // フィルターボタンクリックのハンドラ
    handleFilterClick(e) {
        const filter = e.target.dataset.filter;
        if (filter) {
            this.currentFilter = filter;

            // アクティブなボタンのスタイルを更新
            this.filterButtons.forEach(btn => {
                btn.classList.remove('active');
            });
            e.target.classList.add('active');

            this.renderTodos();
        }
    }
}

// アプリケーションの初期化
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
