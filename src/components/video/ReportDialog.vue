<template>
  <el-dialog
    v-model="dialogVisible"
    title="举报内容"
    width="800px"
    class="report-dialog"
    @close="handleClose"
    center
    bordered
  >
    <!-- 举报理由选择区域 -->
    <div class="report-reason">
      <h3 class="reason-title">选择举报理由 <span class="required">*</span></h3>
      <!-- 内容违规分类 -->
      <div class="category-group">
        <div class="category-label">内容违规：</div>
        <div class="tags">
          <el-tag
            v-for="(item, idx) in contentViolation"
            :key="idx"
            class="reason-tag"
            :class="{ selected: form.violateReportCode === item.reportCode }"
            @click.prevent="handleSelectReason(item, 'content')"
          >
            {{ item.reportDesc }}
          </el-tag>
        </div>
      </div>
      <!-- 效果异常分类 -->
      <div class="category-group">
        <div class="category-label">效果异常：</div>
        <div class="tags">
          <el-tag
            v-for="(item, idx) in effectAbnormal"
            :key="idx"
            class="reason-tag"
            :class="{ selected: form.badCaseReportCode === item.reportCode }"
            @click.prevent="handleSelectReason(item, 'effectAbnormal')"
          >
            {{ item.reportDesc }}
          </el-tag>
        </div>
      </div>
      <!-- 其他分类 -->
      <div class="category-group">
        <div class="category-label">其他：</div>
        <el-input
          v-model="form.reportOtherReason"
          placeholder="其他原因（50字以内）"
          maxlength="50"
          class="other-reason-input"
        />
      </div>
    </div>
    <!-- 底部按钮 -->
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">提交</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, defineEmits, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getAccuseEnum } from '@/api/user'

const emit = defineEmits(['close', 'submit'])
const contentViolation = ref([])
const effectAbnormal = ref([])
const dialogVisible = ref(false)
const form = ref({
  violateReportCode: '',
  badCaseReportCode: '',
  reportOtherReason: ''
})

onMounted(async () => {
  try {
    const { info } = await getAccuseEnum()
    const { violateReportList, badCaseReportList } = info
    contentViolation.value = [...violateReportList]
    effectAbnormal.value = [...badCaseReportList]
  } catch (error) {
    ElMessage.error({
      message: error.message,
      zIndex: 9999
    })
  }
})

function handleSelectReason(item, type) {
  if (type === 'content') {
    // Toggle selection - if same item is clicked again, deselect it
    form.value.violateReportCode =
      form.value.violateReportCode === item.reportCode ? '' : item.reportCode
  } else if (type === 'effectAbnormal') {
    // Toggle selection - if same item is clicked again, deselect it
    form.value.badCaseReportCode =
      form.value.badCaseReportCode === item.reportCode ? '' : item.reportCode
  }
}

function handleSubmit() {
  if (
    !form.value.violateReportCode &&
    !form.value.badCaseReportCode &&
    !form.value.reportOtherReason
  ) {
    ElMessage.warning({
      message: '请选择举报理由或填写其他原因',
      zIndex: 9999
    })
    return
  }
  const reportData = {
    ...form.value
  }
  emit('submit', reportData)
}

function handleClose() {
  dialogVisible.value = false
  form.value = {
    violateReportCode: '',
    badCaseReportCode: '',
    reportOtherReason: ''
  }
}

defineExpose({
  dialogVisible
})
</script>

<style scoped lang="scss">
// 举报理由区域整体样式
.report-reason {
  margin-bottom: 20px;
  font-size: 20px;

  .reason-title {
    font-size: 18px;
    margin-bottom: 16px;
    font-weight: 500;
  }

  .category-group {
    display: flex;
    align-items: flex-start;
    margin-bottom: 24px;

    .category-label {
      min-width: 80px; // 固定分类标签宽度，对齐用
      color: #ccc; // 浅灰文字
      font-size: 16px;
    }

    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
  }
}

// 举报理由标签样式
.reason-tag {
  background-color: #3a3a3a; // 标签背景色
  color: #fff; // 标签文字色
  border: none; // 去掉默认边框
  padding: 6px 20px;
  margin-right: 8px;
  height: 40px;
  font-size: 16px;
  cursor: pointer;

  &:hover {
    background-color: #4f4f4f; // hover 时加深
  }

  // 选中状态样式
  &.selected {
    background-color: #4f4f4f; // 选中时使用主题色
  }
}

// 其他原因输入框样式
.other-reason-input {
  width: 100%;
}

// 底部按钮区域
.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

// 必填星号样式
.required {
  color: #f56c6c;
  margin-left: 2px;
}
</style>
