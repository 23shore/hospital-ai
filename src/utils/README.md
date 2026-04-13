# Followup Utils 使用说明

这个工具文件提供了随访页面中常用的公共功能，包括完成操作处理和加载弹框。

## 主要功能

### 1. handleComplete 函数
公共的完成处理方法，用于处理随访任务的完成操作。

**参数：**
```typescript
interface CompleteParams {
  planId: string;        // 计划ID
  personId: string;      // 人员ID
  startDate: string;     // 开始日期
  completeLoading: boolean;           // 当前加载状态
  setCompleteLoading: (loading: boolean) => void;  // 设置加载状态的函数
}
```

**功能：**
- 检查是否有下一步路由，如果有则跳转
- 防抖处理，避免重复提交
- 调用完成随访计划接口
- 处理成功/失败消息提示
- 成功后跳转到完成提示页面

### 2. useCompleteHandler Hook
React Hook，提供完成操作的状态管理和处理函数。

**参数：**
```typescript
useCompleteHandler(planId: string, personId: string, startDate: string)
```

**返回值：**
```typescript
{
  completeLoading: boolean;           // 加载状态
  handleCompleteAction: () => void;   // 完成操作处理函数
}
```

### 3. CompleteLoadingModal 组件
完成操作时的加载弹框组件。

**Props：**
```typescript
{
  visible: boolean;  // 是否显示弹框
}
```

## 使用示例

### 在页面中使用

```typescript
import { useCompleteHandler, CompleteLoadingModal } from "@/utils/followupUtils";

const MyPage = () => {
  const [searchParams] = useSearchParams();
  const planId = searchParams.get("planId") || "";
  const personId = searchParams.get("personId") || "";
  const startDate = searchParams.get("startDate") || "";

  // 使用公共的完成处理Hook
  const { completeLoading, handleCompleteAction } = useCompleteHandler(planId, personId, startDate);

  // 处理完成操作
  const handleComplete = () => {
    handleCompleteAction();
  };

  return (
    <div>
      {/* 页面内容 */}
      
      {/* 完成按钮 */}
      <Button onClick={handleComplete} loading={completeLoading}>
        完成
      </Button>
      
      {/* 加载弹框 */}
      <CompleteLoadingModal visible={completeLoading} />
    </div>
  );
};
```

### 直接使用 handleComplete 函数

```typescript
import { handleComplete } from "@/utils/followupUtils";

const MyPage = () => {
  const [completeLoading, setCompleteLoading] = useState(false);
  
  const handleCompleteAction = () => {
    handleComplete({
      planId: "plan123",
      personId: "person456", 
      startDate: "2025-08-11",
      completeLoading,
      setCompleteLoading,
    });
  };
  
  return (
    <Button onClick={handleCompleteAction} loading={completeLoading}>
      完成
    </Button>
  );
};
```

## 已集成的页面

- `src/pages/followup/fat/index.tsx` - 体脂测量页面
- `src/pages/followup/heart/index.tsx` - 心电测量页面

## 注意事项

1. 确保页面中有正确的URL参数（planId, personId, startDate）
2. 使用Hook时，组件会自动管理loading状态
3. 直接使用函数时，需要手动管理loading状态
4. CompleteLoadingModal组件会自动显示加载动画和提示文字
