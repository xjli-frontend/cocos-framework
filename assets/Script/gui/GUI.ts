// /*
//  *
//  * GUI入口文件
//  */

import { Node, warn } from 'cc';
import { PopParams, ViewConfig, ViewEnum, ViewType } from "./Defines";
import { LayerPopUp } from "./LayerPopup";
import { LayerTips } from "./LayerTips";
import { LayerUI } from "./LayerUI";
import { GameConfig } from '../common/GameConfig';
import { UiHelper } from '../util/UiHelper';
import { PlatHelper } from '../util/PlatHelper';

export class gui {
    /** ui控制器，包括ui操作界面可使用该模块 常驻节点*/
    public static ui: LayerUI = null;
    /** ui弹出层 */
    public static popup: LayerPopUp = null;
    /** 提示 */
    public static tip: LayerTips = null;

    public static init(root: Node) {
        if (gui.ui) {
            warn('【gui】重复调用初始化！')
            return;
        }
        gui.ui = new LayerUI("LayerUI", new Node());
        gui.popup = new LayerPopUp("LayerPopUp", new Node());
        gui.tip = new LayerTips("LayerTip", new Node());

        UiHelper.addParent(gui.ui.layer, root)
        UiHelper.addParent(gui.popup.layer, root)
        UiHelper.addParent(gui.tip.layer, root)

        let resizeLayers = function () {
            let width = GameConfig.screenSize.width;
            let height = GameConfig.screenSize.height;
            gui.ui.layout(width, height);
            gui.popup.layout(width, height);
            gui.tip.layout(width, height);
        }
        resizeLayers();
        window["$gui"] = gui;
    }

    public static releaseAll() {
        gui.ui.clear();
        gui.popup.clear();
    }

    /**
     *
     * @param viewEnum
     * @param params 要传到界面内的参数
     * @param popParams
     */
    public static open(viewEnum: ViewEnum, params?: any, popParams?: PopParams) {
        const viewConfig = ViewConfig[viewEnum];
        let isFollow = viewConfig.isFollow;
        if (!popParams) popParams = {};
        if (typeof popParams.isFollow == "boolean") {
            isFollow = popParams.isFollow
        }
        popParams = Object.assign(popParams, { isFollow })
        switch (viewConfig.layer) {
            case ViewType.Ui:
                gui.ui.add(viewEnum, params, popParams)
                break;
            case ViewType.PopUp:
                gui.popup.add(viewEnum, params, popParams)
                break;
            case ViewType.Tip:
                gui.tip.add(viewEnum, params, popParams)
                break;
            default:
                break;
        }
    }


    public static delete(viewEnum: ViewEnum) {
        const viewConfig = ViewConfig[viewEnum]
        switch (viewConfig.layer) {
            case ViewType.Ui:
                gui.ui.removeByViewEnum(viewEnum)
                break;
            case ViewType.PopUp:
                gui.popup.removeByViewEnum(viewEnum)
                break;
            case ViewType.Tip:
                gui.tip.removeByViewEnum(viewEnum)
                break;
            default:
                break;
        }
    }

    static goHall(callback?: Function) {
        gui.popup.clear();
        if (!gui.ui.hasView(ViewEnum.Hall)) {
            gui.open(ViewEnum.Hall, null, {
                onAdded: () => {
                    PlatHelper.GameClubButtonShowHide(true);
                    callback && callback();
                }
            });
        }
    }
}
