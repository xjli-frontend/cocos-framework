import { _decorator } from 'cc';
const { ccclass } = _decorator;

import { ComponentExtends } from '../extends/ComponentExtends';
import { gui } from '../gui/GUI';
import { ViewEnum } from '../gui/Defines';
import { Utils } from '../util/Utils';

@ccclass('BtnsCtrol')
export default class BtnsCtrol extends ComponentExtends {

    protected start(): void {
        // 打开确认弹窗
        const btn_open = this.mainNodes.get("btn_open");
        Utils.fixedClick(btn_open, () => {
            gui.open(ViewEnum.Confirm, {
                tipTxt: "提示",
                confirmTxt: "这是一个弹窗示例，点确定或取消试试。",
                okTxt: "确定",
                cancelTxt: "取消",
                callback: (ok: boolean) => {
                    gui.open(ViewEnum.Tip, ok ? "点击了确定" : "点击了取消");
                }
            });
        });

        // 弹出飘字提示
        const btn_tip = this.mainNodes.get("btn_tip");
        Utils.fixedClick(btn_tip, () => {
            gui.open(ViewEnum.Tip, "这是一条 tips 提示");
        });
    }

    onDestroy(): void {
        super.onDestroy();
    }
}
