import { _decorator, Camera, Component, find, Game, game, log, Node } from 'cc';
const { ccclass } = _decorator;

import { ModuleManager } from "./ModuleManager";
import { gui } from "../gui/GUI";
import { ViewEnum } from "../gui/Defines";

@ccclass('Main')
export default class Main extends Component {
    /** 主图层 */
    public static canvas: Node | null = null;

    onLoad() {
        this.initEngine();
        this.initEvents();
        // 初始化 gui 框架
        gui.init(this.node);
        Main.canvas = this.node;
        Main.module = new ModuleManager();
        Main.run();
    }

    /** 初始化引擎 */
    protected initEngine() {
        game.frameRate = 60;
        log(`[Engine] initEngine`);
    }

    /** 初始化事件回调 */
    protected initEvents() {
        game.on(Game.EVENT_SHOW, () => log("cc.game.EVENT_SHOW"));
        game.on(Game.EVENT_HIDE, () => log("cc.game.EVENT_HIDE"));
    }

    static run() {
        gui.ui.clear();
        gui.popup.clear();
        gui.open(ViewEnum.Loading);
    }

    public static module: ModuleManager = null;

    /** 数据管理类 */
    static get Data() {
        return Main.module.dataMg;
    }

    /** 主相机（大厅/UI 使用） */
    public static get mainCamera(): Camera {
        return find("Canvas").getChildByName("mainCamera").getComponent(Camera);
    }

    /** 游戏相机（场景中保留节点，框架里暂不使用） */
    public static get gameCamera(): Camera {
        return find("Canvas").getChildByName("gameCamera").getComponent(Camera);
    }
}
