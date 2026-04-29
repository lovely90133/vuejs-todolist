import Vue from 'vue';
import Vuex from 'vuex';

Vue.use(Vuex);

// 从localStorage加载数据
const loadFromLocalStorage = () => {
  try {
    const todos = localStorage.getItem('todos');
    return todos ? JSON.parse(todos) : [];
  } catch (error) {
    console.error('Error loading todos from localStorage:', error);
    return [];
  }
};

// 保存数据到localStorage
const saveToLocalStorage = (todos) => {
  try {
    localStorage.setItem('todos', JSON.stringify(todos));
  } catch (error) {
    console.error('Error saving todos to localStorage:', error);
  }
};

export default new Vuex.Store({
  state: {
      todos: loadFromLocalStorage(),
      loading: false,
  },
  getters: {
      todos: state => state.todos
  },
  mutations: {
      SET_LOADING (state, flag) {
          state.loading = flag
      },
      SET_TODOS (state, todos) {
          state.todos = todos
          saveToLocalStorage(todos)
      },
      ADD_TODO (state, todoObject) {
          state.todos.push(todoObject)
          saveToLocalStorage(state.todos)
      },
      DELETE_TODO (state, todo) {
          var todos = state.todos
          todos.splice(todos.indexOf(todo), 1)
          saveToLocalStorage(todos)
      },
      UPDATE_TODO (state, todo) {
          var todos = state.todos
          todos.forEach((element, index) => {
              if(element.id === todo.id) {
                  todos[index] = todo;
              }
          });
          state.todos = todos;
          saveToLocalStorage(todos)
      },
      CLEAR_NEW_TODO (state) {
          state.newTodo = ''
      }
  },
  actions: {
      loadTodos ({ commit }) {
          commit('SET_LOADING', true)
          const todos = loadFromLocalStorage()
          commit('SET_TODOS', todos)
          commit('SET_LOADING', false)
      },
      addTodo ({ commit}, { title, tags } ) {
          if (!title) {
              return
          }
          const todo = {
              title: title,
              completed: false,
              tags: tags || [],
              id: randomId()
          }
          commit('ADD_TODO', todo);
      },
      deleteTodo ({ commit }, todo) {
          commit('DELETE_TODO', todo);
      },
      toggleTodo({ commit }, todo){
          const updatedTodo = { ...todo, completed: !todo.completed };
          commit('UPDATE_TODO', updatedTodo);
      },
      editTodo({ commit }, todo){
          commit('UPDATE_TODO', todo);
      },
      clearNewTodo ({ commit }) {
          commit('CLEAR_NEW_TODO')
      }

  }
})


function randomId () {
    return Math.random()
        .toString()
        .substr(2, 10)
}
