/** 全局数据单例（挪挪风格：朴素单例 + 普通字段 + localStorage 持久化） */

import { Utils } from '../util/Utils';

export default class DataManage {
    private static _inst: DataManage;
    public static get inst(): DataManage {
        if (!DataManage._inst) {
            DataManage._inst = new DataManage();
        }
        return DataManage._inst;
    }

    /** 微信 onShow 回调数据（非微信环境为 null） */
    ON_SHOW_DATA: any = null;

    private _music: boolean;
    private _sound: boolean;
    private _vibrator: boolean;

    private constructor() {
        this._music = typeof Utils.parseStorage("music") != "boolean" ? true : Utils.parseStorage("music");
        this._sound = typeof Utils.parseStorage("sound") != "boolean" ? true : Utils.parseStorage("sound");
        this._vibrator = typeof Utils.parseStorage("vibrator") != "boolean" ? true : Utils.parseStorage("vibrator");
    }

    /** 音乐开关 */
    public get music(): boolean { return this._music; }
    public set music(val: boolean) { this._music = val; this.save("music", val); }

    /** 音效开关 */
    public get sound(): boolean { return this._sound; }
    public set sound(val: boolean) { this._sound = val; this.save("sound", val); }

    /** 震动开关 */
    public get vibrator(): boolean { return this._vibrator; }
    public set vibrator(val: boolean) { this._vibrator = val; this.save("vibrator", val); }

    private save(key: string, val: any) {
        Utils.setStorage(key, JSON.stringify(val));
    }

    /** 释放（单例无需真正销毁，保留接口兼容） */
    destory() { }
}
