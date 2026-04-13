// 加密相关（低代码项目拷贝过来的玩意）
import JSEncrypt from 'jsencrypt';
import CryptoJS from 'crypto-js';

const PUBLIC_KEY =
  'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCLMAV+D2c42RSHYrkMDucWLwCbNVphM3lPZ2JHnLdYQIvfJnwgb/2hSnLz5ASpeIVEgZlCHW4WuFHNFXlt4XRbuolV+dymNcXG7PwPw94XUGYw0cuD31EzfbQp+JxeigBv931Bx8CIUsqweagCdXQqCWAL4SPnZ3yu9h3ZLu3qFQIDAQAB';

const PRIVATE_KEY =
  'MIICdQIBADANBgkqhkiG9w0BAQEFAASCAl8wggJbAgEAAoGBAIswBX4PZzjZFIdiuQwO5xYvAJs1WmEzeU9nYkect1hAi98mfCBv/aFKcvPkBKl4hUSBmUIdbha4Uc0VeW3hdFu6iVX53KY1xcbs/A/D3hdQZjDRy4PfUTN9tCn4nF6KAG/3fUHHwIhSyrB5qAJ1dCoJYAvhI+dnfK72Hdku7eoVAgMBAAECgYAEvG+TaIbEom5WZP+S73bhhFvq7BfVMuEv2H65nRWIBTo9L5wNpoHk2RmsPtgBxD4UpKxIWaQDVeZCqjZljMRexc8X+VRRLzBxn76lo1UjmN9rkW+iT5kwyRoRJefYq8BSzSs5wvi4rVnlHzaD4UveNx6RTSRuwwLTq6L/KHNqSQJBAMbMBN0U02yMmoYdnzSEOele2NZRd8qfwG4RxFcsqgKr6KfNc0dYlSXdHbY8MPCpG88/vLTMcTNRSWM4pMvws8sCQQCzPP9T2axFP4I/znBVLIcSpmdEWbQBAU4P/uVKE1db0oN3Z2CAlIgs3MIpoht4bISV3/lWY2lpBh+5KU20qN2fAkBmbWIoIv3YVQ2dApAv99z60CK7Mlidbvgv/jmCjQG/xKFoLCQ0Y4DddHNFnPe+V/N7MiThpuDAhyZf2CSY65lHAkBhYHFDB85c7M0Bh1FmJMPZcQhHjQiLRz8213+QiAN9AlikRUibcpas8N6XqdeMzEAYAM/AjE/XXBleCj+KN/f3AkBLBIi7F+AjgcgxfhB3XwB9e69jBY2nnno77yJX5SVMuH40gpLXk6t4yJ72PGaL7cTnOK/nq9inXY9nSUhEb19U';

const KEY = 'w+LUuRbKIWnLojjAmm0/JA==';

export const rsaEncryptFun = (req: any) => {
  const encrypt = new JSEncrypt();
  encrypt.setPublicKey(PUBLIC_KEY);
  const res = encrypt.encrypt(req);
  return res.toString();
};

export const decryptMI = (cipher: any) => {
  const decrypt = new JSEncrypt();
  decrypt.setPrivateKey(PRIVATE_KEY);
  return decrypt.decrypt(cipher);
};

export const aseEncryptFun = (req: any) => {
  const encryptedData = CryptoJS.AES.encrypt(req, CryptoJS.enc.Utf8.parse(KEY), {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  }).toString();
  return encryptedData;
};
