import { _decorator, game, ProgressBar } from 'cc';
const { ccclass } = _decorator;

import Main from "../common/Main";
import { AsyncQueue, NextFunction } from "../util/AsyncQueue";
import { ComponentExtends } from "../extends/ComponentExtends";
import { UiHelper } from '../util/UiHelper';
import { AudioMgr } from '../common/AudioManager';
import { PlatHelper } from '../util/PlatHelper';

@ccclass('Loading')
export default class Loading extends ComponentExtends {
    loadStep: number = 0;

    onLoad() {
        game.frameRate = 60;
        let asq = new AsyncQueue();
        asq.push((next: NextFunction) => {
            Main.module.init();
            AudioMgr.inst.stop();
            AudioMgr.inst.play("bgm1");
            next();
        });
        asq.complete = () => {
            ++this.loadStep;
        };
        asq.play();

        let stepProgress = [0.5, 1];
        const radio = 200;
        let callfunc = (dt) => {
            let curProgress = this.mainNodes.get("progress").getComponent(ProgressBar).progress;
            curProgress += (dt * radio) / 200;
            if (curProgress < stepProgress[this.loadStep]) {
                this.setProgressVal(curProgress);
            } else {
                curProgress = stepProgress[this.loadStep];
                this.setProgressVal(curProgress);
            }
            if (curProgress == 1) {
                this.unschedule(callfunc);
                Main.module.onEnterHall(() => {
                    UiHelper.destoryNode(this.node);
                });
            }
        };
        this.setProgressVal(0);
        this.schedule(callfunc, 1 / 60);
    }

    onAdded(params: any) {
        PlatHelper.RegisterPlatAppEvent();
        PlatHelper.showShareMenu();
    }

    setProgressVal(val: number) {
        UiHelper.updateLabTxt(this.mainNodes.get("label_des"), `Loading... ${Math.floor(val * 100)}%`)
        let progressCom = this.mainNodes.get("progress").getComponent(ProgressBar);
        progressCom.progress = val;
    }

    start() { }
    onDestroy() {
        super.onDestroy();
    }
}
