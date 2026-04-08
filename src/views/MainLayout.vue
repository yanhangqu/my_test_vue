<template>
  <div class="app-container">
    <!-- <app-header /> -->
    <div class="app-body">
      <app-sidebar />
      <app-main />
    </div>
  </div>
</template>

<script setup>
import AppHeader from '@/components/layout/AppHeader.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppMain from '@/components/layout/AppMain.vue'
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  width: 1920px;
  height: 100vh;
  background-size: 1920px 100vh;
  background-repeat: no-repeat;
}

.app-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}
</style>
