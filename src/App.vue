<template>
  <div id="app">
    <div id="nav">
      <router-link to="/about">About</router-link>
    </div>
    <div id="todo-panel">
    <router-view/>
    </div>
  </div>
</template>

<style>
#app {
  font-family: 'Avenir', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  width: 100%;
  height: 100%;
}
#nav {
  padding: 30px;
}
#nav a {
  font-weight: bold;
  color: #A6B0FA;
  text-decoration: none;
}
#nav a.router-link-exact-active {
  color: #42b983;
}

#todo-panel {
  min-height: calc(100vh - 50px);
  background-color: #FAEDF9;
}

body {
  margin: 0;
  overflow: hidden;
}

</style>
