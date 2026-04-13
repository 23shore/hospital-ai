// 智能导诊
import { useModel } from '@/hooks';

import './index.less';

export default function Index(props: {
  title: string;
}) {
  const { title } = props;
  const [model] = useModel();

  return (
    <div className={`pure-title-wrap ${model}`}>
      <div />{title}
    </div>
  );
}
