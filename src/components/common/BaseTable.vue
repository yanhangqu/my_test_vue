<template>
  <div class="pro-table-container">
    <!-- 筛选表单区域 -->
    <div v-if="showFilter" class="filter-area">
      <el-form :model="filterModel" ref="filterFormRef">
        <el-row :gutter="20">
          <el-col
            v-for="(item, index) in filterItems"
            :key="index"
            :span="item.span || 6"
            :md="item.md || 12"
            :sm="item.sm || 24"
          >
            <el-form-item :label="item.label" :prop="item.prop">
              <!-- 动态渲染表单控件 -->
              <component
                :is="getComponent(item.type)"
                v-bind="item.props || {}"
                v-model="filterModel[item.prop]"
                :placeholder="item.placeholder || `请输入${item.label}`"
              >
                <template v-if="item.type === 'select'">
                  <el-option
                    v-for="opt in item.options"
                    :key="opt.value"
                    :label="opt.label"
                    :value="opt.value"
                  />
                </template>
              </component>
            </el-form-item>
          </el-col>
          <el-col :span="6" :md="12" :sm="24" class="filter-actions">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>搜索
            </el-button>
            <el-button @click="resetFilter">
              <el-icon><Refresh /></el-icon>重置
            </el-button>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <!-- 操作按钮区域 -->
    <div v-if="$slots.actions" class="action-area">
      <slot name="actions" :selected="selectedRows"></slot>
    </div>

    <!-- 表格主体 -->
    <el-table
      :data="data"
      v-loading="loading"
      fit
      border
      stripe
      @selection-change="handleSelectionChange"
      @sort-change="handleSortChange"
      v-bind="tableProps"
    >
      <!-- 多选列 -->
      <el-table-column v-if="showSelection" type="selection" width="55" align="center" />

      <!-- 动态列 -->
      <template v-for="col in columns" :key="col.prop">
        <el-table-column v-bind="col">
          <!-- 自定义列内容（支持图片或其他内容） -->
          <template #default="scope">
            <!-- 如果配置了 slotName，优先用插槽渲染 -->
            <slot v-if="col.slotName" :name="col.slotName" :row="scope.row"></slot>
            <!-- 如果配置了 image，直接渲染图片 -->
            <img
              v-else-if="col.image"
              :src="scope.row[col.prop]"
              :style="col.imageStyle || { width: '50px', height: 'auto' }"
            />
            <!-- 默认渲染文本 -->
            <span v-else>{{ scope.row[col.prop] }}</span>
          </template>
        </el-table-column>
      </template>

      <!-- 操作列 -->
      <el-table-column
        v-if="showActionColumn"
        label="操作"
        fixed="right"
        :width="actionColumnWidth"
        align="center"
      >
        <template #default="scope">
          <slot name="action" :row="scope.row">
            <!-- 默认操作按钮 -->
            <el-button
              v-if="showEditAction"
              size="small"
              type="primary"
              link
              @click="emit('edit', scope.row)"
            >
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button
              v-if="showDeleteAction"
              size="small"
              type="danger"
              link
              @click="emit('delete', scope.row)"
            >
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </slot>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div v-if="showPagination" class="pagination-area">
      <el-pagination
        v-model:current-page="pagination.currentPage"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="pageSizes"
        :layout="paginationLayout"
        @size-change="handlePageSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, unref, isRef, Ref, toRef, isReactive } from 'vue'
import type { ElTable, ElForm, FormItemRule, TableColumnCtx, PaginationProps } from 'element-plus'

// 类型定义
type FilterItemType = 'input' | 'select' | 'date' | 'daterange' | 'custom'

interface FilterItem {
  type: FilterItemType
  prop: string
  label: string
  span?: number
  md?: number
  sm?: number
  placeholder?: string
  props?: Record<string, unknown>
  options?: Array<{ label: string; value: unknown }>
  rules?: FormItemRule[]
}

interface BaseTableProps {
  columns: Array<TableColumnCtx<unknown> & { slotName?: string }>
  data: unknown[]
  filterItems?: Ref<FilterItem[]> | FilterItem[]
  showFilter?: boolean
  showPagination?: boolean
  showSelection?: boolean
  showActionColumn?: boolean
  showEditAction?: boolean
  showDeleteAction?: boolean
  actionColumnWidth?: number | string
  pageSizes?: number[]
  paginationLayout?: string
  tableProps?: Record<string, unknown>
}

const props = withDefaults(defineProps<BaseTableProps>(), {
  data: () => [],
  filterItems: () => [],
  showFilter: true,
  showPagination: true,
  showSelection: false,
  showActionColumn: true,
  showEditAction: true,
  showDeleteAction: true,
  actionColumnWidth: 180,
  pageSizes: () => [10, 20, 50, 100],
  paginationLayout: 'total, sizes, prev, pager, next, jumper',
  tableProps: () => ({})
})

const emit = defineEmits([
  'search',
  'reset',
  'selection-change',
  'sort-change',
  'edit',
  'delete',
  'page-change',
  'size-change'
])

// 状态管理
const filterModel = ref<Record<string, unknown>>({})
const selectedRows = ref<unknown[]>([])
const loading = ref(false)
const pagination = ref({
  currentPage: 1,
  pageSize: props.pageSizes[0],
  total: 0
})
const filterFormRef = ref<InstanceType<typeof ElForm>>()

// 初始化筛选表单模型
const initFilterModel = () => {
  props.filterItems.forEach(item => {
    if (item.type === 'daterange') {
      filterModel.value[item.prop] = []
    } else {
      filterModel.value[item.prop] = ''
    }
  })
}

// 获取对应的组件
const getComponent = (type: FilterItemType) => {
  const componentMap: Record<FilterItemType, string> = {
    input: 'el-input',
    select: 'el-select',
    date: 'el-date-picker',
    daterange: 'el-date-picker',
    custom: 'div'
  }
  return componentMap[type]
}

// 处理搜索
const handleSearch = () => {
  pagination.value.currentPage = 1
  emit('search', filterModel.value)
}

// 处理重置
const resetFilter = () => {
  filterFormRef.value?.resetFields()
  emit('reset')
}

// 处理选择变化
const handleSelectionChange = (val: unknown[]) => {
  selectedRows.value = val
  emit('selection-change', val)
}

// 处理排序变化
const handleSortChange = (val: unknown) => {
  emit('sort-change', val)
}

// 处理分页变化
const handlePageChange = (val: number) => {
  emit('page-change', val)
}

// 处理分页大小变化
const handlePageSizeChange = (val: number) => {
  emit('size-change', val)
}

// 暴露方法
defineExpose({
  getFilterModel: () => filterModel.value,
  updateFilterOptions: (prop: string, options: Array<{ label: string; value: unknown }>) => {
    const items = unref(props.filterItems)
    const index = items.findIndex(item => item.prop === prop)
    if (index >= 0) {
      // 创建新数组确保响应式更新
      const newItems = [...items]
      newItems[index] = {
        ...newItems[index],
        options: [...options] // 新数组引用
      }
      // 如果是 Ref 数据则更新其 value
      if (isRef(props.filterItems)) {
        props.filterItems.value = newItems
      } else if (isReactive(props.filterItems)) {
        props.filterItems.length = 0
        props.filterItems.push(...newItems)
      } else {
        // 普通数组需要父组件重新传递 props
        emit('update:filterItems', newItems)
      }
    }
  },
  resetFilter,
  setLoading: (val: boolean) => (loading.value = val),
  setPagination: (val: Partial<PaginationProps>) => {
    pagination.value = { ...pagination.value, ...val }
  },
  clearSelection: () => {
    const tableRef = filterFormRef.value?.$el.querySelector('.el-table__body-wrapper')
    if (tableRef) {
      tableRef.querySelectorAll('.el-checkbox').forEach((el: unknown) => {
        el.click()
      })
    }
  }
})

// 初始化
initFilterModel()
</script>

<style lang="scss" scoped>
.pro-table-container {
  background-color: var(--color-text-primary);
  padding: 16px;
  border-radius: 4px;

  .filter-area {
    margin-bottom: 16px;
    background-color: #f5f7fa;
    padding: 16px;
    border-radius: 4px;

    .filter-actions {
      display: flex;
      align-items: center;
      height: 32px;
    }
  }

  .action-area {
    margin-bottom: 16px;
  }

  .pagination-area {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
