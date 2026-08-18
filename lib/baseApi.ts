import axios from 'axios';
// const source = axios.CancelToken.source();
import { isArray } from './lang';
import queryString from 'query-string'
class webapi {
  constructor() {

  }

  currUrl = "";

  getEnvName() {
    return "inte"
  }

  contentType(type = 'application/json') {
    // type ? "application/x-www-form-urlencoded; charset=UTF-8" : "application/json"
    return type
  }

  getMessage(res: any, type: any) {
    //show message error
  }

  // 设置全局属性
  setData(data: any = null) {
    return {}
  }

  setWithCredentials() {
    return false
  }

  env(key: string, envName: string = "") {
    envName = envName || this.getEnvName() || 'prod';
    return this[key] && this[key][envName] || undefined;
  }

  setToken(type: any) {
    return {}
  }

  storage(key: any, value: any = "", type: any = "") {
    if (type) {
      localStorage.removeItem(key);
      return;
    } else {
      if (!!value) {
        return localStorage.setItem(key, JSON.stringify(value));
      } else {
        let val = localStorage.getItem(key) || "";
        // console.log(val, 'val')
        return (val && JSON.parse(val)) || "";
      }
    }
  }

  getDomainApi(type: any = "") {
    return ""
  }

  // axiosConfig={
  //   isUrl:"全址：http://www.baidu.com",
  //   header:'multipart/form-data;',
  //   responseType:"json,blob,text",
  //   withCredentials:false,
  //   Url:'http://www.baidu.com/+url=>xxx/xxx',
  //   qs:'fromData 要求传json参数'
  // }
  config(route: string, data: any = undefined, method: string, axiosConfig: any = {}) {
    let url: string = this.getDomainApi().concat(route);
    let header: string = "";
    let responseType: string = "json";//"json,blob..."
    let withCredentials: string = '';
    let onUploadProgress = null;
    let isQs: string = '';//为空为false

    Object.keys(axiosConfig).forEach(v => {
      if (v == "isUrl") {
        url = route;
      } else if (v == "header") {
        header = axiosConfig[v];
      } else if (v == "responseType") {
        responseType = axiosConfig[v];
      } else if (v == "withCredentials") {
        withCredentials = axiosConfig[v]
      } else if (v == 'Url') {
        url = axiosConfig[v].concat(url);
      } else if (v == 'qs') {
        isQs = axiosConfig[v]
      } else if (v == 'api') {
        // getDomainApi 根不同参数取 this.env('envUrl') 里的地址
        url = this.getDomainApi(axiosConfig[v]).concat(route)
      } else if (v == 'onUploadProgress') {
        onUploadProgress = axiosConfig[v];
      }
    })
    return this.request(url, data, method, header, responseType, withCredentials, isQs, onUploadProgress)
  }

  // api.post('/api/person/login', data, { header: 'from' ||header:{type:'',token:''}})
  getHeader(header: any) {
    let ctype = this.contentType(header.type || header);
    let tokenType = header.token || '';
    let headerObj = {
      'Content-Type': ctype
    }
    if (typeof header === 'object') {
      let cbHeader: any = {};
      Object.keys(header).forEach(v => {
        // 排除不需要的参数
        if (!['type', 'token'].includes(v)) {
          cbHeader[v] = header[v];
        }
      })
      Object.assign(headerObj, cbHeader);
    }
    let token = this.setToken(tokenType);
    Object.assign(headerObj, token);
    return headerObj;
  }

  request(url: string, data: any = undefined, method: string, header: any, responseType: string = "json", withCredentials: string = "", isQs: string = "", onUploadProgress: any) {
    let isSession = false;
    this.currUrl = url;
    let headers = this.getHeader(header);
    let params = ['get'].includes(method) ? "params" : "data";
    if (withCredentials != '') {
      if (withCredentials == 'true') {
        isSession = true;
      }
      if (withCredentials == 'false') {
        isSession = false;
      }
    } else {
      isSession = this.setWithCredentials();
    }
    // console.log(data, 'isSession')
    let gData = this.setData(data);
    if (!(Object.keys(gData).length === 0 && Array.isArray(data))) {
      data = Object.assign(gData, data);
    }
    if (headers["Content-Type"].includes('urlencoded') && !['get'].includes(method)) {
      if (!isQs) {
        data = queryString.stringify(data);
      }
    } else if (headers["Content-Type"].includes('multipart')) {
      let formData = new FormData();
      if (Object.keys(data).length > 0) {
        Object.keys(data).forEach(v => {
          // 判断是否为上传多文件类型 的数组
          if (isArray(data[v])) {
            if (data[v].length && data[v][0] instanceof File) {
              data[v].forEach(file => {
                formData.append(v, file)
              })
            }
          } else {
            formData.append(v, data[v])
          }
        })
        data = formData;
      }
    }
    let soucrs: object = {
      url: url,
      method: method,
      headers: headers,
      [params]: data,
      responseType: responseType,
      withCredentials: isSession
    }
    if (onUploadProgress) {
      soucrs['onUploadProgress'] = onUploadProgress;
    }
    // debugger;
    // if (Object.keys(data || {}).length > 0) {
    //   soucrs[params] = data;
    // }
    return axios.request(soucrs).catch(res => {
      if (!res.response) {
        this.getMessage({ code: 404, data: res.config.url }, 'catch');
        return { data: { error: true, code: -1, ...res.response?.data } }
      }
      else if (res.response.status != 200) {
        if (res.request.responseType == "blob") {
          this.getMessage({ code: res.response.status, data: res.response.statusText }, 'catch');
          return { data: { error: true, code: -1, ...res.response?.data } }
        } else {
          this.getMessage({ code: res.response.status, data: res.response.data }, 'catch');
          return { data: { error: true, code: -1, ...res.response?.data } }
        }
      } else {
        this.getMessage(res, 'catch');
      }
    }).then(res => {
      let result: any = res
      if (!result?.data?.error && (result.request.responseType != "blob" || result.request.responseType != "stream")) {
        this.getMessage(res, 'then');
      }

      if (result.request && result.request.responseType && (result.request.responseType == "blob" || result.request.responseType == "stream")) {
        return res
      }

      if (result?.data && String(result?.data.code)) {
        return this.setResult({ ...result.data, _api: result?.config?.url });
      } else {
        return this.setResult({ code: result?.status, data: res?.data, _api: result?.config?.url })
      }
      result = null;
    })

  }

  setResult(data) {
    return data
  }

  get(url: any, data: any = undefined, config = {}) {
    return this.config(url, data, 'get', config)
  }
  post(url: any, data: any = undefined, config = {}) {
    return this.config(url, data, 'post', config);
  }
  put(url: any, data: any = undefined, config = {}) {
    return this.config(url, data, 'PUT', config);
  }
  delete(url: any, data: any = undefined, config = {}) {
    return this.config(url, data, 'delete', config)
  }
}
export default webapi;
