import { _decorator, Toggle, Node, SpriteFrame, Texture2D } from 'cc';
import { Message } from '../../event/MessageManager';
import { ComponentExtends } from '../../extends/ComponentExtends';
import { UiHelper } from '../../util/UiHelper';
import { Utils } from '../../util/Utils';


const { ccclass } = _decorator;
@ccclass('ConfirmComponent')
export default class ConfirmComponent extends ComponentExtends {

    protected start(): void {
        const btn_close = Utils.GetNode(this.node, "btn_close");
        Utils.fixedClick(btn_close, () => {
            UiHelper.destoryNode(this.node);
            this.param.callback && this.param.callback(false);
        })
        const btn_cancel = Utils.GetNode(this.node, "btn_cancel");
        const btn_ok = Utils.GetNode(this.node, "btn_ok");
        if (this.param.cancelTxt) {
            UiHelper.updateBtnButtonTxt(btn_cancel, this.param.cancelTxt)
        }
        if (this.param.okTxt) {
            UiHelper.updateBtnButtonTxt(btn_ok, this.param.okTxt)
        }
        const txtNode = Utils.GetNode(this.node, "txt");
        if (this.param.confirmTxt) {
            UiHelper.updateLabTxt(txtNode, this.param.confirmTxt)
        }
        const titleNode = Utils.GetNode(this.node, "bg_title");
        if (this.param.tipTxt) {
            UiHelper.updateLabTxt(titleNode, this.param.tipTxt)
        }
        Utils.fixedClick(btn_cancel, () => {
            UiHelper.destoryNode(this.node);
            this.param.callback && this.param.callback(false);
        })

        Utils.fixedClick(btn_ok, () => {
            UiHelper.destoryNode(this.node);
            this.param.callback && this.param.callback(true);
        })

    }

    param: any;
    onAdded(param: any) {
        this.param = param;
    }

    onDestroy(): void {
        super.onDestroy();
    }

}