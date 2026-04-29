import Vue from 'vue';
import Vuex from 'vuex';
import axios from 'axios';

Vue.use(Vuex);

// 创建 axios 实例
const api = axios.create({
  baseURL: 'http://localhost:3001',
  timeout: 10000
});

export default new Vuex.Store({
  state: {
      todos: [],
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
      },
      ADD_TODO (state, todoObject) {
          state.todos.push(todoObject)
      },
      DELETE_TODO (state, todo) {
          var todos = state.todos
          todos.splice(todos.indexOf(todo), 1)
      },
      UPDATE_TODO (state, todo) {
          var todos = state.todos
          todos.forEach((element, index) => {
              if(element.id === todo.id) {
                  todos[index] = todo;
              }
          });
          state.todos = todos;
      },
      CLEAR_NEW_TODO (state) {
          state.newTodo = ''
      }
  },
  actions: {
      async loadTodos ({ commit }) {
          commit('SET_LOADING', true)
          try {
              const response = await api.get('/todos')
              commit('SET_TODOS', response.data)
          } catch (error) {
          } finally {
              commit('SET_LOADING', false)
          }
      },
      async addTodo ({ commit}, { title, tags } ) {
          if (!title) {
              return
          }
          const todo = {
              title: title,
              completed: false,
              tags: tags || []
          }
          try {
              const response = await api.post('/todos', todo)
              commit('ADD_TODO', response.data)
          } catch (error) {
          }
      },
      async deleteTodo ({ commit }, todo) {
          try {
              await api.delete(`/todos/${todo.id}`)
              commit('DELETE_TODO', todo)
          } catch (error) {
          }
      },
      async toggleTodo({ commit }, todo){
          const updatedTodo = { ...todo, completed: !todo.completed };
          try {
              const response = await api.put(`/todos/${todo.id}`, updatedTodo)
              commit('UPDATE_TODO', response.data)
          } catch (error) {
          }
      },
      async editTodo({ commit }, todo){
          try {
              const response = await api.put(`/todos/${todo.id}`, todo)
              commit('UPDATE_TODO', response.data)
          } catch (error) {
          }
      },
      clearNewTodo ({ commit }) {
          commit('CLEAR_NEW_TODO')
      }

  }
})
