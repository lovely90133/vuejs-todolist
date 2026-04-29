<template>
  <div class="main">
    <!-- 搜索和筛选区域 -->
    <div class="search-filter-section">
      <div class="search-box">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索关键词..."
          prefix-icon="el-icon-search"
          clearable
          @clear="clearSearch"
        >
        </el-input>
      </div>
      <div class="filter-tags">
        <span class="filter-label">筛选标签：</span>
        <el-select
          v-model="selectedFilterTags"
          multiple
          placeholder="选择标签筛选"
          style="flex: 1"
        >
          <el-option
            v-for="tag in allTags"
            :key="tag"
            :label="tag"
            :value="tag"
          >
          </el-option>
        </el-select>
      </div>
    </div>

    <!-- 新增Todo区域 -->
    <div class="add-todo-section">
      <el-input
        v-model="newTodo"
        placeholder="输入Todo标题..."
        @keyup.enter="addTodo"
        style="margin-bottom: 10px"
      >
        <el-button
          slot="append"
          type="primary"
          @click="addTodo"
          :disabled="!newTodo.trim()"
        >
          添加
        </el-button>
      </el-input>
      <div class="new-tags-input">
        <span class="tags-label">标签：</span>
        <el-tag
          v-for="(tag, index) in newTags"
          :key="index"
          closable
          @close="removeNewTag(index)"
          style="margin-right: 5px; margin-bottom: 5px"
        >
          {{ tag }}
        </el-tag>
        <el-input
          v-model="tempNewTag"
          placeholder="输入标签后回车添加"
          size="mini"
          style="width: 120px"
          @keyup.enter="addNewTag"
          @blur="addNewTag"
        >
          <el-button
            slot="append"
            size="mini"
            @click="addNewTag"
          >
            添加
          </el-button>
        </el-input>
      </div>
    </div>

    <!-- Todo列表 -->
    <div class="todo-list-section">
      <el-table
        :data="filteredTodos"
        empty-text="No Items"
        class="wrapper"
        row-key="id"
        @select="toggleTodo"
        ref="todoTable"
      >
        <el-table-column type="selection" style="width: 30px">
        </el-table-column>
        <el-table-column label="Todo" min-width="400">
          <template slot-scope="scope">
            <div v-if="editingTodoId === scope.row.id" class="edit-mode">
              <el-input
                v-model="editTitle"
                size="mini"
                @keyup.enter="saveEdit"
                style="margin-bottom: 10px"
              >
              </el-input>
              <div class="edit-tags">
                <el-tag
                  v-for="(tag, index) in editTags"
                  :key="index"
                  closable
                  @close="removeEditTag(index)"
                  style="margin-right: 5px; margin-bottom: 5px"
                >
                  {{ tag }}
                </el-tag>
                <el-input
                  v-model="tempEditTag"
                  placeholder="输入标签后回车添加"
                  size="mini"
                  style="width: 120px"
                  @keyup.enter.native="addEditTag"
                  @blur.native="addEditTag"
                >
                </el-input>
              </div>
              <div class="edit-actions">
                <el-button size="mini" type="primary" @click="saveEdit">
                  保存
                </el-button>
                <el-button size="mini" @click="cancelEdit">
                  取消
                </el-button>
              </div>
            </div>
            <div v-else class="view-mode">
              <div
                class="todo-title"
                :class="{ completed: scope.row.completed }"
                @click="startEdit(scope.row)"
              >
                {{ scope.row.title }}
              </div>
              <div class="todo-tags" v-if="scope.row.tags && scope.row.tags.length > 0">
                <el-tag
                  v-for="(tag, index) in scope.row.tags"
                  :key="index"
                  size="mini"
                  style="margin-right: 5px; margin-top: 5px"
                >
                  {{ tag }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template slot-scope="scope">
            <span class="destroy" @click="deleteTodo(scope.$index, filteredTodos)"></span>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
export default {
  name: 'todolist',
  data: function () {
    return {
      newTodo: '',
      newTags: [],
      tempNewTag: '',
      searchKeyword: '',
      selectedFilterTags: [],
      editingTodoId: null,
      editTitle: '',
      editTags: [],
      tempEditTag: ''
    }
  },
  created () {
    this.$store.dispatch('loadTodos')
  },

  updated () {
    let todos = this.$store.getters.todos
    todos.forEach(todo => {
      this.$refs.todoTable.toggleRowSelection(todo, todo.completed)
    })
  },

  computed: {
    todos () {
      const todos = this.$store.getters.todos
      console.log('todos:', todos)
      return todos
    },

    allTags () {
      const tagsSet = new Set()
      this.todos.forEach(todo => {
        if (todo.tags) {
          todo.tags.forEach(tag => tagsSet.add(tag))
        }
      })
      const tags = Array.from(tagsSet)
      console.log('allTags:', tags)
      return tags
    },

    filteredTodos () {
      let result = this.todos

      if (this.searchKeyword.trim()) {
        const keyword = this.searchKeyword.toLowerCase().trim()
        result = result.filter(todo => {
          const titleMatch = todo.title.toLowerCase().includes(keyword)
          const tagsMatch = (todo.tags || []).some(tag =>
            tag.toLowerCase().includes(keyword)
          )
          return titleMatch || tagsMatch
        })
      }

      if (this.selectedFilterTags.length > 0) {
        result = result.filter(todo => {
          const todoTags = todo.tags || []
          return this.selectedFilterTags.every(filterTag =>
            todoTags.includes(filterTag)
          )
        })
      }

      console.log('filteredTodos:', result)
      return result
    }
  },

  methods: {
    addTodo () {
      if (!this.newTodo.trim()) return

      console.log('newTags:', this.newTags)
      this.$store.dispatch('addTodo', {
        title: this.newTodo.trim(),
        tags: [...this.newTags]
      })

      this.newTodo = ''
      this.newTags = []
      this.tempNewTag = ''
    },

    addNewTag () {
      console.log('addNewTag called, tempNewTag:', this.tempNewTag)
      if (this.tempNewTag.trim() && !this.newTags.includes(this.tempNewTag.trim())) {
        this.newTags.push(this.tempNewTag.trim())
        console.log('newTags after push:', this.newTags)
      }
      this.tempNewTag = ''
    },

    removeNewTag (index) {
      this.newTags.splice(index, 1)
    },

    deleteTodo (index, rows) {
      this.$store.dispatch('deleteTodo', rows[index])
    },

    toggleTodo (selection, todo) {
      this.$store.dispatch('toggleTodo', todo)
    },

    startEdit (todo) {
      this.editingTodoId = todo.id
      this.editTitle = todo.title
      this.editTags = [...(todo.tags || [])]
      this.tempEditTag = ''
    },

    saveEdit () {
      if (!this.editTitle.trim()) {
        this.cancelEdit()
        return
      }

      const todo = this.todos.find(t => t.id === this.editingTodoId)
      if (todo) {
        const updatedTodo = {
          ...todo,
          title: this.editTitle.trim(),
          tags: [...this.editTags]
        }
        this.$store.dispatch('editTodo', updatedTodo)
      }

      this.cancelEdit()
    },

    cancelEdit () {
      this.editingTodoId = null
      this.editTitle = ''
      this.editTags = []
      this.tempEditTag = ''
    },

    addEditTag () {
      if (this.tempEditTag.trim() && !this.editTags.includes(this.tempEditTag.trim())) {
        this.editTags.push(this.tempEditTag.trim())
      }
      this.tempEditTag = ''
    },

    removeEditTag (index) {
      this.editTags.splice(index, 1)
    },

    clearSearch () {
      this.searchKeyword = ''
    },

    handleKeyUp (event) {
      if (event.key === 'Enter') {
        this.addNewTag()
      }
    }
  }
}
</script>
<style>
.destroy {
  display: none;
  position: absolute;
  top: 15px;
  right: 5px;
  bottom: 0;
  width: 40px;
  height: 40px;
  margin: auto 0;
  font-size: 30px;
  color: #cc9a9a;
  transition: color 0.2s ease-out;
  align-content: center;
  cursor: pointer;
}

.destroy:hover {
  color: #af5b5e;
}

.destroy:after {
  content: '×';
}

tr:hover .destroy {
  display: block;
}

.wrapper {
  border: 1px solid #ebeef5;
}

.main {
  margin-left: 12%;
  margin-right: 12%;
  border-right: 1px solid #ebeef5;
  height: 100%;
  padding-top: 2rem;
}

.search-filter-section {
  background: white;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 15px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.search-box {
  margin-bottom: 10px;
}

.filter-tags {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-label,
.tags-label {
  font-weight: 500;
  color: #606266;
  white-space: nowrap;
}

.add-todo-section {
  background: white;
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 15px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.new-tags-input {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
}

.todo-list-section {
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.view-mode {
  cursor: pointer;
  padding: 5px 0;
}

.todo-title {
  font-size: 14px;
  line-height: 1.5;
}

.todo-title.completed {
  text-decoration: line-through;
  color: #c0c4cc;
}

.edit-mode {
  padding: 5px 0;
}

.edit-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 10px;
}

.edit-actions {
  display: flex;
  gap: 10px;
}

.el-table .cell,
.el-table th div {
  padding-right: 10px;
  overflow: visible !important;
  text-overflow: ellipsis;
}

.el-table {
  border-radius: 0.4rem;
}

.el-table_1_column_1.el-table-column--selection.is-leaf .cell {
  display: none;
}

.el-table_2_column_4.el-table-column--selection.is-leaf .cell {
  display: none;
}
</style>
