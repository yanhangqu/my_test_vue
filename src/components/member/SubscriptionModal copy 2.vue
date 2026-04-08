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
          <div class="membership-info">
            <div class="info-item">
              <span class="label">续费会员</span>
              <span class="value">（有效期：2025.02.03）</span>
            </div>
          </div>

          <!-- 会员套餐 -->
          <div class="membership-plans">
            <!-- 免费套餐 -->
            <div class="plan-card free-plan">
              <div class="plan-header">
                <h3>免费</h3>
                <p>0元/月</p>
                <p>永久</p>
              </div>
              <div class="plan-footer">
                <button class="btn-current">当前版本</button>
              </div>
            </div>

            <!-- 基础会员 -->
            <div class="plan-card basic-plan">
              <div class="plan-header">
                <h3>
                  <el-icon color="cyan"><StarFilled /></el-icon>基础会员/月
                </h3>
                <p><span class="price">￥10</span></p>
                <p><span class="discount">10折</span></p>
                <p>原价：<span class="original-price">X元/月</span></p>
              </div>
              <div class="plan-actions">
                <button class="btn-primary">订阅包月基础会员</button>
              </div>
              <div class="plan-benefits">
                <ul>
                  <li>注册领取X星币</li>
                  <li>生成文字画面更快</li>
                  <li>生成图片速度更快</li>
                  <li>生成视频速度更快</li>
                </ul>
              </div>
            </div>

            <!-- 黄金会员 -->
            <div class="plan-card gold-plan">
              <div class="plan-header">
                <h3>黄金会员/3月</h3>
                <p><span class="original-price">X元/3月</span></p>
                <p><span class="discount">10折</span></p>
                <p>原价：45元</p>
              </div>
              <div class="plan-actions">
                <button class="btn-primary">订阅包季基础会员</button>
              </div>
              <div class="plan-benefits">
                <ul>
                  <li>注册领取X星币</li>
                  <li>生成文字画面更快</li>
                  <li>生成图片速度更快</li>
                  <li>生成视频速度更快</li>
                </ul>
              </div>
            </div>

            <!-- 铂金会员 -->
            <div class="plan-card platinum-plan">
              <div class="plan-header">
                <h3>铂金会员/半年</h3>
                <p><span class="original-price">X元/半年</span></p>
                <p><span class="discount">10折</span></p>
                <p>原价：100元</p>
              </div>
              <div class="plan-actions">
                <button class="btn-primary">订阅包年高级会员</button>
              </div>
              <div class="plan-benefits">
                <ul>
                  <li>注册领取X星币</li>
                  <li>生成文字画面更快</li>
                  <li>生成图片速度更快</li>
                  <li>生成视频速度更快</li>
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
          <div class="starcoin-info">
            <div class="info-item">
              <span class="label">当前星币余额</span>
              <span class="value">100星币</span>
            </div>
          </div>

          <!-- 星币套餐 -->
          <div class="starcoin-plans">
            <!-- 星币套餐1 -->
            <div class="plan-card starcoin-plan">
              <div class="plan-header">
                <h3>100星币</h3>
                <p><span class="original-price">10元</span></p>
                <p><span class="discount">无折扣</span></p>
                <p>原价：10元</p>
              </div>
              <div class="plan-actions">
                <button class="btn-primary">购买</button>
              </div>
            </div>

            <!-- 星币套餐2 -->
            <div class="plan-card starcoin-plan">
              <div class="plan-header">
                <h3>500星币</h3>
                <p><span class="original-price">50元</span></p>
                <p><span class="discount">9折</span></p>
                <p>原价：50元</p>
              </div>
              <div class="plan-actions">
                <button class="btn-primary">购买</button>
              </div>
            </div>

            <!-- 星币套餐3 -->
            <div class="plan-card starcoin-plan">
              <div class="plan-header">
                <h3>1000星币</h3>
                <p><span class="original-price">100元</span></p>
                <p><span class="discount">8折</span></p>
                <p>原价：100元</p>
              </div>
              <div class="plan-actions">
                <button class="btn-primary">购买</button>
              </div>
            </div>

            <!-- 星币套餐4 -->
            <div class="plan-card starcoin-plan">
              <div class="plan-header">
                <h3>5000星币</h3>
                <p><span class="original-price">500元</span></p>
                <p><span class="discount">7折</span></p>
                <p>原价：500元</p>
              </div>
              <div class="plan-actions">
                <button class="btn-primary">购买</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 使用 emits 来触发关闭事件
defineEmits(['close'])

// 控制当前激活的tab
const activeTab = ref('membership')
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
  background: #08121d;
  border-radius: 16px;
  width: 1600px;
  height: 84vh;
  overflow-y: auto;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
  border-radius: 50px;
  border: 1px solid;
  box-sizing: border-box;
  border-image: linear-gradient(90deg, #b322fd 0%, #1aeef3 100%) 1;
  padding: 20px;
  color: white;

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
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
    padding: 20px 0;

    .tab-navigation {
      display: flex;
      margin-bottom: 20px;
      border-bottom: 1px solid #00bfff;

      .tab-item {
        padding: 10px 20px;
        cursor: pointer;
        color: #ccc;
        font-weight: bold;
        transition: all 0.3s ease;
        border-bottom: 2px solid transparent;

        &.active {
          color: #00bfff;
          border-bottom: 2px solid #00bfff;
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
      gap: 20px;
      margin-bottom: 20px;

      .plan-card {
        background: rgba(255, 255, 255, 0.05);
        border-radius: 12px;
        padding: 15px;
        border: 1px solid var(--color-button-background-transparent);
        transition: transform 0.3s ease;
        // height: 480px;

        &:hover {
          transform: translateY(-5px);
        }

        .plan-header {
          text-align: center;
          margin-bottom: 15px;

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

        .price {
          font-size: 24px;
          font-weight: bold;
        }

        .discount {
          color: #ffcc00;
          font-weight: bold;
        }

        .plan-actions {
          text-align: center;
          margin-bottom: 15px;
        }

        .btn-primary {
          background: linear-gradient(135deg, #00bfff, #0077ff);
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 16px;
          transition: all 0.3s ease;

          &:hover {
            background: linear-gradient(135deg, #0077ff, #0055cc);
            transform: translateY(-2px);
          }
        }

        .btn-current {
          background: #00bfff;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: not-allowed;
          font-size: 14px;
        }

        .plan-benefits {
          ul {
            list-style: none;
            padding: 0;
            margin: 0;

            li {
              padding: 5px 0;
              color: #ccc;
              font-size: 16px;
              position: relative;
              padding-left: 20px;

              &::before {
                content: '✓';
                color: #00bfff;
                position: absolute;
                left: 0;
                font-weight: bold;
              }
            }
          }
        }
      }
    }

    .modal-footer {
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
