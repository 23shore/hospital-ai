import { Form, Input, Button, Spin, message } from "antd";
import "./index.less";
import { useState, useEffect } from "react";
import { queryCaptcha, loginByDoctor } from "@/services/login";
import { history } from "umi";
import vConsoleManager from "@/utils/vconsole";

const Login = () => {
  const [form] = Form.useForm();
  const [captchaImageUrl, setCaptchaImageUrl] = useState<string>("");
  const [uuid, setUuid] = useState<string>("");
  const [captchaLoading, setCaptchaLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // 生成UUID
  const generatorUUID = () => {
    return (Math.random() * 10000).toFixed(0);
  };

  // 安卓端登录校验
  const checkAndroidLogin = (phone: string, password: string): Promise<any> => {
    return new Promise((resolve) => {
      // 检查是否在安卓环境中
      const android = (window as any).Android;
      if (typeof android !== "undefined" && android.loginByAccount) {
        // 设置回调函数
        (window as any).onLoginResult = (result: any) => {
          console.log("安卓端登录结果:", result);
          // 根据result判断登录是否成功
          // 这里需要根据实际的result格式来判断
          const parseJson = JSON.parse(result);
          const isSuccess = parseJson && parseJson.success;
          resolve({ isSuccess, msg: parseJson.message });
        };

        // 调用安卓端登录方法
        try {
          android.loginByAccount(phone, password);
        } catch (error) {
          console.error("调用安卓端登录方法失败:", error);
          resolve({ isSuccess: false, msg: "调用安卓端登录方法失败" });
        }
      } else {
        // 不在安卓环境中，直接返回true
        console.log("非安卓环境，跳过安卓端登录校验");
        resolve({ isSuccess: true, msg: "非安卓环境，跳过安卓端登录校验" });
      }
    });
  };

  // 刷新图形验证码
  // const refreshCaptcha = async () => {
  //   setCaptchaLoading(true);
  //   const _uuid = generatorUUID();

  //   try {
  //     const {
  //       resultCode: code,
  //       resultObject: data,
  //       resultMsg: msg,
  //     }: any = await queryCaptcha({ uuid: _uuid });
  //     if (code === "0") {
  //       setUuid(_uuid);
  //       setCaptchaImageUrl(`data:image/png;base64,${data}`);
  //     } else {
  //       console.error("获取验证码失败:", msg);
  //     }
  //   } catch (error) {
  //     console.error("获取验证码异常:", error);
  //   } finally {
  //     setCaptchaLoading(false);
  //   }
  // };

  // 处理表单提交
  const handleSubmit = async (values: any) => {
    // 表单验证
    if (!values.username) {
      message.warning("请输入有效的工号或手机号");
      return;
    }

    if (!values.password) {
      message.warning("请输入密码");
      return;
    }

    // if (!values.captcha) {
    //   message.warning("请输入图形验证码");
    //   return;
    // }

    setIsSubmitting(true);
    // message.loading({ content: "登录中...", key: "login" });

    try {
      // const { resultCode: code, resultObject: data }: any = await loginByDoctor(
      //   {
      //     uuid: uuid,
      //     workNo: values.username,
      //     code: values.captcha,
      //     password: values.password,
      //   }
      // );

      // message.destroy("login");

      // if (code === '0') {
      // 存储登录状态和token
      // sessionStorage.setItem('token', data?.cookie);
      // sessionStorage.setItem('userInfo', JSON.stringify(data));

      // 校验安卓端登录
      message.loading({ content: "登录中...", key: "androidLogin" });
      const { isSuccess: androidLoginSuccess, msg: androidLoginMsg } =
        await checkAndroidLogin(values.username, values.password);
      message.destroy("androidLogin");

      if (androidLoginSuccess) {
        message.success("登录成功");
        // 登录成功后跳转到首页
        // history.replace('/followup?mobile=' + data.mobile);
      } else {
        message.warning(androidLoginMsg);
        // 可以选择是否继续跳转，这里选择继续跳转
        // history.replace('/followup?mobile=' + data.mobile);
      }
      // }
      // else if (code === '07-01-3-024-000013') {
      //   // 刷新图形验证码
      //   refreshCaptcha();
      // }
    } catch (error) {
      console.error("登录异常:", error);
      message.error("登录失败，请稍后重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 初始化验证码
  useEffect(() => {
    // refreshCaptcha();
    // 初始化VConsole
    const vConsoleInstance = vConsoleManager.init();
    // 清理函数
    return () => {
      if (vConsoleInstance) {
        vConsoleManager.destroy();
      }
    };
  }, []);

  return (
    <div className="pad-login">
      <div className="login-box">
        <div className="login-box-left"></div>
        <div className="login-box-right">
          <div className="login-tabs">
            <div className="login-tabs-item">账户登录</div>
          </div>
          <Form
            form={form}
            name="login_form"
            layout="vertical"
            onFinish={handleSubmit}
            // initialValues={{
            //   username: '13511751497',
            //   password: '123456'
            // }}
          >
            <Form.Item
              name="username"
              label="账号"
              rules={[{ required: true, message: "请输入手机号" }]}
              
            >
              <Input placeholder="请输入手机号"  />
            </Form.Item>
            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: "请输入密码" }]}
            >
              <Input.Password placeholder="请输入密码" />
            </Form.Item>
            {/* <Form.Item
              name="captcha"
              label="验证码"
              rules={[{ required: true, message: "请输入验证码" }]}
            >
              <Input
                placeholder="请输入验证码"
                addonAfter={
                  captchaLoading ? (
                    <Spin size="small" />
                  ) : (
                    <img
                      src={captchaImageUrl}
                      alt="验证码"
                      onClick={refreshCaptcha}
                      title="点击刷新验证码"
                    />
                  )
                }
              />
            </Form.Item> */}
            <div className="login-form-bottom">
              <div className="login-form-bottom-left">
                <span onClick={() => { (window as any).Android?.goToRegister();}}>账号注册</span>
                <span onClick={() => { (window as any).Android?.goToForgetPassword();}}>忘记密码</span>
              </div>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              className="login-form-button"
              loading={isSubmitting}
            >
              立即登录
            </Button>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default Login;
