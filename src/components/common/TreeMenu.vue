<template>
  <el-menu
    :default-active="activeMenu"
    :collapse="collapse"
    background-color="none"
    text-color="var(--color-text-primary)"
    active-text-color="var(--color-text-title)"
    :unique-opened="true"
    :router="true"
  >
    <template v-for="menu in menus" :key="menu.id">
      <el-sub-menu v-if="menu.children" :index="menu.path">
        <template #title>
          <SvgIcon :name="`index-${menu.icon}`" class="aside-icon" />
          <span>{{ menu.title }}</span>
        </template>
        <el-menu-item
          v-for="(subMenu, subIdx) in menu.children"
          :key="subMenu.id"
          :index="subMenu.path"
        >
          <template #title>
            <div class="sub-icon" :class="`icon-sub-${subIdx}`"></div>
            <span>{{ subMenu.title }}</span>
          </template>
        </el-menu-item>
      </el-sub-menu>
      <el-menu-item v-else :index="menu.path">
        <SvgIcon :name="`index-${menu.icon}`" class="aside-icon" />
        <template #title>{{ menu.title }}</template>
      </el-menu-item>
    </template>
  </el-menu>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

defineProps({
  menus: {
    type: Array,
    required: true
  },
  collapse: {
    type: Boolean,
    default: false
  }
})

const route = useRoute()
function countOccurrences(str, subStr) {
  return str.split(subStr).length - 1
}
// 动态计算激活菜单
const activeMenu = computed(() => {
  const { path } = route
  const count = countOccurrences(path, '/')
  if (count > 1) {
    const result = path.replace(/\/[^\/]*$/, '')
    return result
  } else {
    return path
  }
})
</script>

<style scoped lang="scss">
.el-menu {
  border-right: none;
  > .el-menu-item {
    margin-bottom: 12px;
    color: #e0f5ff99;
    // font-weight: bold;
    // &::before {
    //   content: '';
    //   position: absolute;
    //   left: 0;
    //   top: 0;
    //   bottom: 0;
    //   width: 6px;
    // }
    &:hover,
    &.is-active {
      // color: var(--color-text-primary);
      color: var(--color-button-background-linear-green1);
      background: none;
      // background: var(--color-button-background-transparent);
      &::before {
        // background: var(--color-border-linear-green);
      }
    }
  }
  > .el-sub-menu {
    // margin-bottom: 20px;
    :deep(.el-sub-menu__title) {
      // &::before {
      //   content: '';
      //   position: absolute;
      //   left: 0;
      //   top: 0;
      //   bottom: 0;
      //   width: 6px;
      // }
      // &:hover {
      //   background-color: var(--color-button-background-transparent);
      //   &::before {
      //     background: var(--color-border-linear-green);
      //   }
      // }
      > span {
        // font-weight: bold;
      }
      // .el-sub-menu__icon-arrow {
      //   margin-top: -6px;
      //   transform: scale(1.4) !important;
      //   color: var(--color-text-title);
      // }
    }
    .el-menu {
      // margin-top: 20px;
      > .el-menu-item {
        // margin-top: 10px;
        // margin-bottom: 0;
        > span {
          // font-size: 18px;
        }
      }
    }
  }
}
.el-menu--vertical:not(.el-menu--collapse):not(.el-menu--popup-container) .el-menu-item,
.el-menu--vertical:not(.el-menu--collapse):not(.el-menu--popup-container)
  .el-menu-item-group__title,
.el-menu--vertical:not(.el-menu--collapse):not(.el-menu--popup-container) .el-sub-menu__title {
  padding: 0;
}
.el-menu-item {
  display: flex;
  flex-direction: column;
  height: auto;
  font-size: 16px;
}
.aside-icon {
  width: 16px;
  height: 16px;
}
.sub-icon {
  width: 10px;
  height: 10px;
  border-radius: 10px;
  margin-right: 8px;
  &.icon-sub-0 {
    background: var(--color-button-background-linear-red);
  }
  &.icon-sub-1 {
    background: var(--color-button-background-linear-orange);
  }
  &.icon-sub-2 {
    background: var(--color-button-background-linear-green);
  }
  &.icon-sub-3 {
    background: var(--color-button-background-linear-blue);
  }
  &.icon-sub-4 {
    background: var(--color-button-background-linear-neonpink);
  }
}
</style>
