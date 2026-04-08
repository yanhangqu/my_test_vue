<!-- src/components/member/SubscriptionModal.vue -->
<template>
  <div class="subscription-modal-overlay" @click="$emit('close')">
    <div class="subscription-modal-content" @click.stop>
      <div class="modal-header">
        <h2>开启恒星AI，让创作如璀璨星河般浩瀚无垠</h2>
        <button class="close-button" @click="$emit('close')">×</button>
      </div>

      <div class="modal-body">
        <!-- Tab导航 -->
        <div class="tab-navigation">
          <div
            class="tab-item"
            :class="{ active: activeTab === 'membership' }"
            @click="activeTab = 'membership'"
          >
            会员计划
          </div>
          <div
            class="tab-item"
            :class="{ active: activeTab === 'starcoin' }"
            @click="activeTab = 'starcoin'"
          >
            充星币
          </div>
        </div>

        <!-- 会员计划内容 -->
        <div v-show="activeTab === 'membership'">
          <!-- <div class="membership-info">
            <div class="info-item">
              <span class="label">续费会员</span>
              <span class="value">（有效期：2025.02.03）</span>
            </div>
          </div> -->

          <!-- 会员套餐 -->
          <div class="membership-plans">
            <div
              v-for="plan in membershipPlans"
              :key="plan.id"
              class="plan-card"
              :class="plan.planClass"
            >
              <div class="plan-header">
                <h3 class="title">
                  <el-icon v-if="plan.icon" :color="plan.iconColor">
                    <component :is="plan.icon" />
                  </el-icon>
                  {{ plan.name }}
                  <!-- <span class="discount" v-if="plan.discount">{{ plan.discount }}折</span> -->
                </h3>
                <p v-if="plan.price">
                  <span class="price">{{ plan.price }}元</span>
                </p>
                <p v-else><span class="price">0元</span></p>
                <p v-if="plan.originalPrice">
                  原价：<span class="original-price">{{ plan.originalPrice }}元</span>
                </p>
                <p v-else><span >永久</span></p>
              </div>
              <div class="plan-actions" v-if="plan.actionText">
                <button
                  class="btn-primary"
                  :class="{ 'btn-current': plan.isCurrent }"
                  :disabled="plan.isCurrent"
                   @click="handleBuyStar(plan)"
                >
                  {{ plan.actionText }}
                </button>
              </div>
              <p class="count" v-if="plan.coinGift">获得{{ plan.coinGift }}星币</p>
              <!-- <div class="plan-footer" v-if="plan.isCurrent">
                <button class="btn-current">当前版本</button>
              </div> -->
              <div class="plan-benefits" v-if="plan.benefits">
                <ul>
                  <li v-for="(benefit, index) in plan.benefits" :key="index">
                    {{ benefit }}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <!-- 底部说明 -->
          <div class="modal-footer">
            <p class="note">*积分有效期2年，到期后自动清零*</p>
          </div>
        </div>

        <!-- 充星币内容 -->
        <div v-show="activeTab === 'starcoin'">
          <!-- <div class="starcoin-info">
            <div class="info-item">
              <span class="label">当前星币余额</span>
              <span class="value">100星币</span>
            </div>
          </div> -->

          <!-- 星币套餐 -->
          <div class="starcoin-plans">
            <div
              v-for="plan in starcoinPlans"
              :key="plan.id"
              class="plan-card star-card"
              :class="plan.planClass"
            >
              <div class="plan-header">
                <p v-if="plan.price" class="title-box">
                  <span class="star-count"><SvgIcon name="common-star1" />{{ plan.coins }}</span>
                  <p v-if="plan.discount">
                    <span class="discount"><span class="discount-text">限时特惠</span></span>
                    <!-- <span class="discount"><span class="discount-text">限时特惠</span>&nbsp;&nbsp;&nbsp;&nbsp;{{ plan.discount }}折</span> -->
                  </p>
                </p>
              </div>
              <div class="bottom-box">
                <p v-if="plan.originalPrice">
                  <span class="price">{{ plan.price }}元</span>
                  <span class="original-price" style="margin-left:8px">{{ plan.originalPrice }}元</span>
                </p>
                <div class="plan-actions">
                <button class="btn-primary" @click="handleBuyStar(plan)">立即购买</button>
              </div>
              </div>
            </div>
          </div>
          <!-- 底部说明 -->
          <div class="modal-footer">
            <p class="note">*积分有效期2年，到期后自动清零*</p>
          </div>
        </div>
      </div>
    </div>
  </div>
  <PayModal
    :visible="showModal"
    :price="68"
    :data="curPlan"
    @close="showModal = false"
    @timeout="handleTimeout"
    @order-success="showModal = false"
  />
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { StarFilled } from '@element-plus/icons-vue'
import { getMemberRule, getStarRule } from '@/api/member'
import PayModal from './PayModal.vue'
const showModal = ref(false)
// 使用 emits 来触发关闭事件
defineEmits(['close'])
const curPlan = ref(null)
const handleBuyStar = (plan) => {
  curPlan.value = plan
  showModal.value = true
}
onMounted(async () => {
  const { info } = await getMemberRule()
  const actionTexts = [ '订阅包月基础会员', '订阅包季基础会员', '订阅包年高级会员']
  if (info[0].id === 1) {
    actionTexts.unshift('订阅限时会员')
  } else {
    if (actionTexts.length > 3) {
      actionTexts.shift()
    }
  }

  info.forEach((item, idx) => {
    switch(item.id) {
      case 1:
        item = {
          ...item,
          actionText: actionTexts[idx],
          benefits: ['新客试用，快速感受平台核心能力']
        }
        membershipPlans.push(item)
        break
      case 2:
        item = {
          ...item,
          actionText: actionTexts[idx],
          benefits: ['标准队列快速响应', '一句话生成结构化剧本', '生成清晰画质图片', '基础人物形象稳定', '提供统一风格的基础场景','支持稳定的高清视频生成']
        }
        membershipPlans.push(item)
        break
        case 3: 
        item = {
          ...item,
          actionText: actionTexts[idx],
          benefits: ['全流程加速', '多角色、多线叙事剧本生成', '超清图片输出', '多镜头人物高度一致', '场景风格统一、空间逻辑连贯','高一致性视频生成、细节重丰富']
        }
        membershipPlans.push(item)
        break
        case 4: 
        item = {
          ...item,
          actionText: actionTexts[idx],
          benefits: ['专属通道极速生成', '专业级剧本深度优化', '超清高保真图片', '高精度人物一致性', '物理级光影渲染确保场景真实统一','电影级视频表现，镜头自然流畅']
        }
        membershipPlans.push(item)
        break
    }
  })
  let res = await getStarRule()
  res.info.forEach((item, idx) => {
    starcoinPlans.push(item)
  })
})
// 控制当前激活的tab
const activeTab = ref('membership')

// 会员套餐数据
// const membershipPlans = reactive([
//   {
//     id: 1,
//     name: '免费',
//     price: null,
//     originalPrice: null,
//     discount: null,
//     description: '永久',
//     actionText: null,
//     isCurrent: true,
//     planClass: 'free-plan',
//     icon: null,
//     benefits: null
//   },
//   {
//     id: 2,
//     name: '基础会员/月',
//     price: 10,
//     originalPrice: '50',
//     discount: '9.5折',
//     description: '原价：X元/月',
//     coinGift: 100,
//     actionText: '订阅包月基础会员',
//     isCurrent: false,
//     planClass: 'basic-plan',
//     icon: 'StarFilled',
//     iconColor: 'cyan',
//     benefits: ['注册领取X星币', '生成文字画面更快', '生成图片速度更快', '生成视频速度更快']
//   },
//   {
//     id: 3,
//     name: '黄金会员/3月',
//     price: 20,
//     originalPrice: '100',
//     discount: '9折',
//     description: '原价：45元',
//     actionText: '订阅包季基础会员',
//     isCurrent: false,
//     planClass: 'gold-plan',
//     icon: null,
//     benefits: ['注册领取X星币', '生成文字画面更快', '生成图片速度更快', '生成视频速度更快']
//   },
//   {
//     id: 4,
//     name: '铂金会员/半年',
//     price: 30,
//     originalPrice: '300',
//     discount: '8.5折',
//     description: '原价：100元',
//     actionText: '订阅包年高级会员',
//     isCurrent: false,
//     planClass: 'platinum-plan',
//     icon: null,
//     benefits: ['注册领取X星币', '生成文字画面更快', '生成图片速度更快', '生成视频速度更快']
//   }
// ])
const membershipPlans = reactive([
  {
    id: 0,
    name: '免费',
    price: 0,
    originalPrice: null,
    discount: null,
    description: '永久',
    actionText: '当前版本',
    isCurrent: true,
    planClass: 'free-plan',
    icon: null,
    benefits: []
  }
])

// 星币套餐数据
const starcoinPlans = reactive([
  // {
  //   id: 1,
  //   name: '100星币',
  //   price: 10,
  //   originalPrice: '10元',
  //   discount: '无折扣',
  //   description: '原价：10元',
  //   actionText: '购买',
  //   planClass: 'starcoin-plan'
  // },
  // {
  //   id: 2,
  //   name: '500星币',
  //   price: 50,
  //   originalPrice: '50元',
  //   discount: '9折',
  //   description: '原价：50元',
  //   actionText: '购买',
  //   planClass: 'starcoin-plan'
  // },
  // {
  //   id: 3,
  //   name: '1000星币',
  //   price: 100,
  //   originalPrice: '100元',
  //   discount: '8折',
  //   description: '原价：100元',
  //   actionText: '购买',
  //   planClass: 'starcoin-plan'
  // },
  // {
  //   id: 4,
  //   name: '5000星币',
  //   price: 500,
  //   originalPrice: '500元',
  //   discount: '7折',
  //   description: '原价：500元',
  //   actionText: '购买',
  //   planClass: 'starcoin-plan'
  // }
])
</script>

<style lang="scss" scoped>
.subscription-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.subscription-modal-content {
  width: 1600px;
  height: 800px;
  background: #08121d;
  border: 1px solid transparent;
  box-sizing: border-box;
  border-radius: 50px;
  padding: 20px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
  color: white;
  position: relative;
  &::before {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    background: linear-gradient(90deg, #b322fd 0%, #1aeef3 100%);
    border-radius: 50px;
    z-index: -1;
    pointer-events: none;
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 10px;
    text-align: center;

    h2 {
      font-size: 24px;
      font-weight: bold;
      background: linear-gradient(90deg, #2af598 0%, #009efd 100%);
      background-clip: text;
      color: var(--color-text-transparent);
      text-align: center;
      margin: 0;
    }
  }

  .close-button {
    background: none;
    border: none;
    color: white;
    font-size: 40px;
    cursor: pointer;
    padding: 5px;
    transition: transform 0.2s;

    &:hover {
      transform: scale(1.2);
    }
  }

  .modal-body {
    padding-bottom: 20px;

    .tab-navigation {
      display: flex;
      margin-bottom: 20px;

      .tab-item {
        padding: 10px 20px;
        cursor: pointer;
        color: #ccc;
        font-weight: bold;
        transition: all 0.3s ease;
        border-bottom: 2px solid transparent;
        font-size: 18px;

        &.active {
          background: linear-gradient(90deg, #B465DA 0%, #CF6CC9 33%, #EE609C 66%, #EE609C 100%);
          background-clip: text;
          color: transparent;
          border-bottom: 2px solid #EE609C;
        }

        &:hover:not(.active) {
          color: #fff;
        }
      }
    }

    .membership-info,
    .starcoin-info {
      margin-bottom: 20px;

      .info-item {
        margin-bottom: 10px;
        display: flex;
        justify-content: space-between;

        .label {
          color: #00bfff;
          font-weight: bold;
        }

        .value {
          color: #ccc;
          font-size: 14px;
        }
      }
    }

    .membership-plans,
    .starcoin-plans {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 30px;
      margin-bottom: 20px;

      .plan-card {
        background: rgba(255, 255, 255, 0.05);
        border-radius: 30px;
        padding: 12px 24px;
        border: 1px solid var(--color-button-background-transparent);
        transition: transform 0.3s ease;
        position: relative;
        box-sizing: border-box;
        &:hover {
          transform: translateY(-5px);
        }
        .plan-header {
          text-align: left;
          margin-bottom: 15px;
          position: relative;
          .title {
            position: relative;
            background: linear-gradient(90deg, #AC32E4 0%, #7918F2 48%, #4801FF 100%);
            background-clip: text;
            color: transparent;
            font-weight: bold;
            font-size: 24px;
            text-align: center;
          }

          .title-box {
            display: flex;
          }

          h3 {
            margin: 0;
            font-size: 18px;
          }

          p {
            margin: 5px 0;
            font-size: 16px;
          }
        }

        .original-price {
          text-decoration: line-through;
          color: #ccc;
        }

        .count {
          font-size: 20px;
          font-weight: 500;
          text-align: center;
          color: var(--color-text-title);
          margin-bottom: 12px;
        }
        .star-count {
          font-size: 24px;
          display: flex;
          align-items: center;
          color: var(--color-text-title);
          svg {
            margin-right: 10px;
          }
        }

        .price {
          font-size: 24px;
          font-weight: bold;
        }

        .discount {
          background: linear-gradient(90deg, #43E97B 0%, #38F9D7 100%);
          background-clip: text;
          color: transparent;
          font-weight: bold;
          position: absolute;
          right: 0;
          .discount-text {
            font-weight: bold;
            background: linear-gradient(180deg, #00CDAC 0%, #8DDAD5 100%);
            background-clip: text;
            color: transparent;
          }
        }

        .plan-actions {
          text-align: center;
          margin-top: 40px;
          margin-bottom: 20px;
        }

        .btn-primary {
          background: linear-gradient(90deg, #FF057C 0%, #8D0B93 50%, #321575 100%);
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 50px;
          cursor: pointer;
          font-size: 16px;
          transition: all 0.3s ease;
          width: 100%;

          &:hover {
            transform: translateY(-2px);
          }
        }

        .btn-current {
          // background: #00bfff;
          // color: white;
          // border: none;
          // padding: 8px 16px;
          // border-radius: 8px;
          // cursor: not-allowed;
          // font-size: 14px;
        }

        .plan-benefits {
          display: flex;
          justify-content: center;
          color: var(--color-text-title);
          ul {
            list-style: none;
            padding: 0;
            margin: 0;

            li {
              padding: 5px 0;
              font-size: 16px;
              position: relative;
              padding-left: 20px;

              &::before {
                content: '✓';
                color: var(--color-text-title);
                position: absolute;
                left: 0;
                font-weight: bold;
              }
            }
          }
        }
      }
      
    }

    .membership-plans {
      .plan-card {
        padding: 34px 24px 24px 34px;
      }
    }
    .starcoin-plans { 
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      .plan-card {
         display: flex;
        flex-direction: column;
        justify-content: space-between;
        border-radius: 10px;
        .plan-actions {
        margin-top: 0;
        margin-bottom: 0;
        .btn-primary {
          background: linear-gradient(90deg, #2AF598 0%, #009EFD 100%);
          color: #000000;
        }
      }
      }
      .star-card {
        width: 380px;
        height: 200px;
      }
      .btn-primary { 
        width: 140px !important;
      }
      .bottom-box {
        display: flex;
        justify-content: space-between;
        align-items: end;
      }
      
    }
    .modal-footer {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      text-align: center;
      padding-top: 20px;
      .note {
        color: #ccc;
        font-size: 14px;
      }
    }
  }
}
</style>
