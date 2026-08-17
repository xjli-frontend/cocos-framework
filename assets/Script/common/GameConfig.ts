import { view } from 'cc';

/** 全局配置（极简：只保留 UI 框架需要的通用配置） */
export class GameConfig {

    public static clone(obj: any) {
        const tempObj = JSON.stringify(obj);
        if (tempObj) {
            return JSON.parse(tempObj);
        }
        return tempObj;
    }

    /** 屏幕可视尺寸 */
    public static get screenSize() {
        return view.getVisibleSize();
    }
}
