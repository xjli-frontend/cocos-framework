import { _decorator, Component, isValid, Label, Sprite, tween, UIOpacity, utils, v3, Vec2, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

import { UiHelper } from "../util/UiHelper";
import { Utils } from "../util/Utils";

@ccclass('Tips')
export default class Tips extends Component {
    @property(Label)
    lab: Label | null = null;
    onLoad() {


    }
    onAdded(param) {
        const rootNode = Utils.GetNode(this.node, "root");
        const uiOpacity = rootNode.getComponent(UIOpacity);
        uiOpacity.opacity = 255;
        const delayTime = 0;
        const moveTime = 1;
        const t1 = tween(uiOpacity).to(moveTime, { opacity: 0 }, { easing: 'quadIn' });
        const t2 = tween(rootNode).to(moveTime, { position: v3(0, 150) }, { easing: 'quadIn' });
        tween(rootNode).delay(delayTime).parallel(
            t1, t2
        ).call(() => {
            UiHelper.destoryNode(this.node);
        }).start();
        UiHelper.updateLabTxt(this.lab.node, param);
    }

}

