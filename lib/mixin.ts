import msg from '@packages/message/message';
import spinner from '@packages/spinner/spinner';
import { isArray, isObject } from './lang';
const { log } = console;
export const yy = {
  spinner,
  msg,
  log: log.bind(console),
  getUrlParame(name) {
    var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
    var r = window.location.search.substr(1).match(reg);//search,查询？后面的参数，并匹配正则
    if (r != null) return unescape(r[2]); return null;
  },
  rt: {
    push(path) {
      let isHast = window.location.hash.includes('#');
      let url = path;
      if (isHast) {
        if (path[0] != '/') {
          url = `#/${path}`
        } else {
          url = `#${path}`
        }
      }
      window.location.href = `${window.location.origin}${window.location.pathname}${url}`
    }
  },
  href(href, target, obj) {
    let el = document.createElement("a");
    document.body.appendChild(el);
    el.href = href;
    if (obj) {
      let parm = href.includes('?') ? '' : '?';
      for (let item in obj) {
        parm += `${item}=${obj[item]}&`;
      }
      parm = parm.substring(0, parm.length - 1);
      el.href += parm;
    }
    if (!target) {
      el.target = '_blank';
    }
    el.click();
    document.body.removeChild(el);
  },
  // 用于将字节数（bytes）转换为更易读的单位（如 KB、MB、GB、TB 等）
  formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    // 防止超出 sizes 范围
    const index = Math.min(i, sizes.length - 1);

    if (sizes[index]) {
      return parseFloat((bytes / Math.pow(k, index)).toFixed(decimals)) + ' ' + sizes[index];
    }

    return bytes + ' B';
  },
  storage(key: any, value: any = "", type: any = "") {
    if (type) {
      localStorage.removeItem(key);
      return;
    } else {
      if (!!value) {
        return localStorage.setItem(key, JSON.stringify(value));
      } else {
        let val = localStorage.getItem(key) || "";
        return (val && JSON.parse(val)) || "";
      }
    }
  },
  downExcel(name, type, data, allName: any = "") {
    console.log(data)
    const stream: any = data; // 后端用stream返回Excel文件
    const blob: any = new Blob([stream], { type: type == 'doc' ? "application/x-msword" : 'application/x-xls' });
    const downloadElement = document.createElement('a');
    const href = window.URL.createObjectURL(blob); // 创建下载的链接
    downloadElement.href = href;
    downloadElement.download = `${name}.${type}`; // 下载后文件名
    document.body.appendChild(downloadElement);
    downloadElement.click(); // 点击下载
    document.body.removeChild(downloadElement); // 下载完成移除元素
    window.URL.revokeObjectURL(href); // 释放掉blob对象
  },
  getUrl(url) {
    return new URL(url, import.meta.url).href
  },
  // obj 对像，no排除不空清空的值
  clearDeep(obj, no = []) {
    for (const key in obj) {
      if (no.includes(key)) {
        continue;
      }
      if (obj.hasOwnProperty(key)) {
        if (isObject(obj[key]) && !isArray(obj[key])) {
          this.clearDeep(obj[key]); // 递归清空嵌套对象
        } else {
          if (isArray(obj[key])) {
            obj[key] = [];
          } else if (typeof obj[key] == "string") {
            obj[key] = "";
          } else if (typeof obj[key] == "number") {
            obj[key] = "";
          } else if (typeof obj[key] == "boolean") {
            obj[key] = false;
          }
        }
      }
    }
    return obj
  }
}
export default yy
