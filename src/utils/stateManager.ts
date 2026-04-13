/**
 * 页面状态管理工具
 * 用于在页面跳转时保存和恢复页面状态
 */

interface PageState {
  [key: string]: any;
  timestamp?: number;
}

interface StateManagerOptions {
  key: string;
  expireTime?: number; // 过期时间（毫秒），默认1小时
  autoSave?: boolean; // 是否自动保存
}

class StateManager {
  private options: StateManagerOptions;

  constructor(options: StateManagerOptions) {
    this.options = {
      expireTime: 3600000, // 默认1小时
      autoSave: false,
      ...options,
    };
  }

  /**
   * 保存页面状态
   */
  saveState(state: PageState): void {
    try {
      const stateToSave = {
        ...state,
        timestamp: Date.now(),
      };
      sessionStorage.setItem(this.options.key, JSON.stringify(stateToSave));
      console.log(`✅ 状态已保存: ${this.options.key}`, stateToSave);
    } catch (error) {
      console.error(`❌ 保存状态失败: ${this.options.key}`, error);
    }
  }

  /**
   * 恢复页面状态
   */
  restoreState<T = PageState>(): T | null {
    try {
      const savedState = sessionStorage.getItem(this.options.key);
      if (!savedState) {
        return null;
      }

      const parsedState = JSON.parse(savedState) as PageState;
      
      // 检查是否过期
      if (parsedState.timestamp && Date.now() - parsedState.timestamp > (this.options.expireTime || 3600000)) {
        console.log(`⏰ 状态已过期: ${this.options.key}`);
        this.clearState();
        return null;
      }

      console.log(`✅ 状态已恢复: ${this.options.key}`, parsedState);
      return parsedState as T;
    } catch (error) {
      console.error(`❌ 恢复状态失败: ${this.options.key}`, error);
      this.clearState();
      return null;
    }
  }

  /**
   * 清除页面状态
   */
  clearState(): void {
    try {
      sessionStorage.removeItem(this.options.key);
      console.log(`🗑️ 状态已清除: ${this.options.key}`);
    } catch (error) {
      console.error(`❌ 清除状态失败: ${this.options.key}`, error);
    }
  }

  /**
   * 检查是否有保存的状态
   */
  hasState(): boolean {
    try {
      const savedState = sessionStorage.getItem(this.options.key);
      if (!savedState) {
        return false;
      }

      const parsedState = JSON.parse(savedState) as PageState;
      
      // 检查是否过期
      if (parsedState.timestamp && Date.now() - parsedState.timestamp > (this.options.expireTime || 3600000)) {
        this.clearState();
        return false;
      }

      return true;
    } catch (error) {
      return false;
    }
  }
}

/**
 * 创建状态管理器实例
 */
export function createStateManager(options: StateManagerOptions): StateManager {
  return new StateManager(options);
}

/**
 * 随访页面状态管理器
 */
export const followupStateManager = createStateManager({
  key: 'followup_page_state',
  expireTime: 3600000, // 1小时
});

/**
 * 统计页面状态管理器
 */
export const staticsStateManager = createStateManager({
  key: 'statics_page_state',
  expireTime: 3600000, // 1小时
});

export default StateManager;
