// 左侧菜单
import React, { useEffect, useState } from 'react';
import { history } from 'umi';
import { queryMyMenuList } from '@/services/AIManager';
import './index.less';

// 素材
// import iconWork from '@/assets/image/aiManager/menus/icon_work.png';
// import iconWorkActive from '@/assets/image/aiManager/menus/icon_work_active.png';
// import iconUser from '@/assets/image/aiManager/menus/icon_user.png';
// import iconUserActive from '@/assets/image/aiManager/menus/icon_user_active.png';
// import iconRole from '@/assets/image/aiManager/menus/icon_role.png';
// import iconRoleActive from '@/assets/image/aiManager/menus/icon_role_active.png';
// import iconMarket from '@/assets/image/aiManager/menus/icon_market.png';
// import iconMarketActive from '@/assets/image/aiManager/menus/icon_market_active.png';
// import iconAudit from '@/assets/image/aiManager/menus/icon_audit.png';
// import iconAuditActive from '@/assets/image/aiManager/menus/icon_audit_active.png';
// import iconAgent from '@/assets/image/aiManager/menus/icon_agent.png';
// import iconAgentActive from '@/assets/image/aiManager/menus/icon_agent_active.png';

export default function Index() {
  const OSS_URL = process.env.AI_MANAGER_OSS_URL;
  const [menus, setMenus] = useState<any[]>([
    // {
    //   code: 'iconAgent',
    //   menuName: '智能体管理',
    //   path: '/aiManager/agents',
    //   icon: iconAgent,
    //   iconActive: iconAgentActive,
    // },
    // {
    //   code: 'icon_market',
    //   menuName: '智能体市场',
    //   path: '/aiManager/agentMarket',
    //   icon: iconMarket,
    //   iconActive: iconMarketActive,
    // },
    // {
    //   code: 'icon_audit',
    //   menuName: '申请审核',
    //   path: '/aiManager/audit',
    //   icon: iconAudit,
    //   iconActive: iconAuditActive,
    // },
    // {
    //   code: 'icon_work',
    //   menuName: '我的工作台',
    //   path: '/aiManager/work',
    //   icon: iconWork,
    //   iconActive: iconWorkActive,
    // },
    // {
    //   code: 'icon_user',
    //   menuName: '用户管理',
    //   path: '/aiManager/users',
    //   icon: iconUser,
    //   iconActive: iconUserActive,
    // },
    // {
    //   code: 'icon_role',
    //   menuName: '角色管理',
    //   path: '/aiManager/roles',
    //   icon: iconRole,
    //   iconActive: iconRoleActive,
    // },
  ]);
  const [curMenu, setCurMenu] = useState<any>(menus[0] || {});

  useEffect(() => {
    queryMyMenuListApi();
    document.title = '智能体管理平台';
  }, []);

  // 获取菜单接口
  const queryMyMenuListApi = async () => {
    const res = await queryMyMenuList({});
    if (res.resultCode === '0') {
      const resMenus: any[] = res.resultObject || [];
      setMenus(resMenus.map((v) => ({
        ...v,
        icon: v.iconUrl.split(',')[0],
        iconActive: v.iconUrl.split(',')[1],
      })));

      const curMenu = resMenus.find((v) => v.path === location.pathname);
      if (curMenu) {
        setCurMenu(curMenu);
      } else if (resMenus[0]) {
        setCurMenu(resMenus[0]);
        history.replace(resMenus[0].path, { name: resMenus[0].menuName });
      }
    }
  };

  const onClickMenuItem = (item: any) => {
    setCurMenu(item);
    history.replace(item.path, { name: item.menuName });
  };

  return (
    <div className="ai-mgr-menus">
      {
        menus.map((item) => {
          return (
            <div key={item.path} className={`item ${item.path === curMenu?.path ? 'active' : ''}`} onClick={() => onClickMenuItem(item)}>
              <div className="icon-con">
                <img
                  alt=""
                  src={`${OSS_URL}/images/hospital-ai-helper${item.path === curMenu?.path ? item.iconActive : item.icon}`}
                />
              </div>
              <p>{item.menuName}</p>
            </div>
          );
        })
      }
      {
        menus.length === 0 &&
        <div className="no-login">
          <div className="item">
            <div className="img" />
            <div className="text" />
          </div>
          <div className="item">
            <div className="img" />
            <div className="text" />
          </div>
          <div className="item">
            <div className="img" />
            <div className="text" />
          </div>
        </div>
      }
    </div>
  );
}
