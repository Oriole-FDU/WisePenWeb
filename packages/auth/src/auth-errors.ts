import { ApiError } from './apis/request';

export function describeLoginError(error: unknown): string {
  if (!(error instanceof ApiError)) return '登录失败，请重试。';
  if (error.kind === 'cancelled') return '';
  if (error.code === 3121) return '账号已禁用。';
  if (error.code === 3111 || error.kind === 'unauthorized') return '账号或密码错误。';
  return describeAuthError(error);
}

export function describeAuthError(error: ApiError): string {
  switch (error.kind) {
    case 'unauthorized':
      return '登录状态未生效。请重新读取登录状态，或重新登录。';
    case 'forbidden':
      return '当前账号无权访问。';
    case 'network':
      return '无法连接到服务，请检查网络后重试。';
    case 'timeout':
      return '连接服务超时，请重试。';
    case 'invalid-response':
      return '服务返回了无法识别的响应，请稍后重试。';
    case 'http':
      return '服务暂时无法处理请求，请稍后重试。';
    default:
      return '请求失败，请重试。';
  }
}
