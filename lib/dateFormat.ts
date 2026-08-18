/**
 * 将各种格式的日期输入标准化为 Date 对象
 */
export const dateNormalize = (date: any = undefined): Date => {
  if (date == null) {
    return new Date();
  }

  if (date instanceof Date) {
    return new Date(date.getTime()); // 避免传入的 Date 被意外修改
  }

  if (typeof date === 'string') {
    // 如果是纯数字字符串（如 "1700000000000"）
    if (/^\d+$/.test(date)) {
      const timestamp = Number(date);
      return !isNaN(timestamp) ? new Date(timestamp) : new Date(NaN);
    }

    // ISO 8601 或带 'T' 的格式直接解析
    if (date.includes('T')) {
      return new Date(date);
    }

    // 替换中文“年月日”或横线为斜杠，兼容常见格式
    const normalized = date.replace(/[年月日\-]/g, '/');
    return new Date(normalized);
  }

  if (typeof date === 'number') {
    return new Date(date);
  }

  // 兜底：返回无效日期
  return new Date(NaN);
};

/**
 * 补零函数（0~9 → '00'~'09'）
 */
const padZero = (num: number): string => (num < 10 ? `0${num}` : String(num));

/**
 * 格式化日期
 * @param date 输入日期（支持 Date、number、string）
 * @param format 格式字符串，如 'yyyy-MM-dd hh:mm:ss'
 * @returns 格式化后的字符串，或时间戳（若 format === 'number'）
 */
export const formatDate = (date: any = undefined, format = 'yyyy-MM-dd'): string | number => {
  const d = dateNormalize(date);

  if (format === 'number') {
    return d.getTime();
  }

  if (isNaN(d.getTime())) {
    return 'Invalid Date';
  }

  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const seconds = d.getSeconds();
  const dayOfWeek = d.getDay();

  const weekEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const weekZh = ['日', '一', '二', '三', '四', '五', '六'];

  return format.replace(
    /yyyy|yy|MM|M|dd|d|hh|mm|ss|星期|周|www|week/g,
    (token) => {
      switch (token) {
        case 'yyyy': return String(year);
        case 'yy': return String(year).slice(-2);
        case 'MM': return padZero(month);
        case 'M': return String(month);
        case 'dd': return padZero(day);
        case 'd': return String(day);
        case 'hh': return padZero(hours);
        case 'mm': return padZero(minutes);
        case 'ss': return padZero(seconds);
        case '星期': return `星期${weekZh[dayOfWeek]}`;
        case '周': return `周${weekZh[dayOfWeek]}`;
        case 'week': return weekEn[dayOfWeek];
        case 'www': return weekEn[dayOfWeek].slice(0, 3);
        default: return token;
      }
    }
  );
};

/**
 * 计算两个时间之间的差值（倒计时/剩余时间）
 * @param startTime 起始时间（支持任意 dateNormalize 支持的格式）
 * @param endTime 结束时间
 * @param diffType 输出粒度：'dd'（天）、'hh'（时）、'mm'（分）、'ss'（秒）、'sss'（毫秒）
 * @returns 格式化后的剩余时间字符串，如 "2天3时5分"
 */
export const getDateDiff = (
  startTime: any,
  endTime: any,
  diffType: 'dd' | 'hh' | 'mm' | 'ss' | 'sss' = 'dd'
): string | number => {
  const start = dateNormalize(startTime);
  const end = dateNormalize(endTime);
  const diffMs = end.getTime() - start.getTime();

  if (diffType === 'sss') {
    return diffMs;
  }

  const diffSec = Math.floor(diffMs / 1000);
  const seconds = diffSec % 60;
  const minutes = Math.floor(diffSec / 60) % 60;
  const hours = Math.floor(diffSec / 3600) % 24;
  const days = Math.floor(diffSec / (3600 * 24));

  const parts: string[] = [];

  if (days > 0 && ['dd'].includes(diffType)) {
    parts.push(`${days}天`);
  }

  if (hours > 0 && ['dd', 'hh'].includes(diffType)) {
    parts.push(`${hours}时`);
  }

  if (minutes > 0 && ['dd', 'hh', 'mm'].includes(diffType)) {
    parts.push(`${minutes}分`);
  }

  if (seconds > 0 && ['dd', 'hh', 'mm', 'ss'].includes(diffType)) {
    parts.push(`${seconds}秒`);
  }

  // 如果没有任何部分（例如 0 秒），返回 "0秒"（可选）
  return parts.length > 0 ? parts.join('') : '0秒';
};

/**
 * 解构日期为 [年, 月, 日, 时, 分, 秒] 数组
 */
export const refDate = (date: any): string[] => {
  const str = formatDate(date, 'yyyy-MM-dd-hh-mm-ss') as string;
  return str.split('-');
};

export default formatDate;