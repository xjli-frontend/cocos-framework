/*
 * gui模块常用类型定义
 */
import { Node } from 'cc';
/*** 回调参数对象定义 */
interface UIpopParams {

    /** 节点添加到层级以后的回调 在onLoad之后start之前触发*/
    onAdded?: (node: Node, params: any) => void,

    /**
     * destroy之后回调
     */
    onRemoved?: (node: Node, params: any) => void,

    onUpdate?: (node: Node, params: any) => void,

    /** 
     * 注意：调用`delete`或`$delete`才会触发此回调，如果`this.node.destroy()`，该回调将直接忽略。
     * 
     * 如果指定onBeforeRemoved，则next必须调用，否则节点不会被正常删除。
     * 
     * 比如希望节点做一个FadeOut然后删除，则可以在`onBeforeRemoved`当中播放action动画，动画结束后调用next
     * 
     * */
    onBeforeRemove?: (node: Node, next: Function) => void,

    /**
     * 节点创建失败的回调
     */
    onError?: (error: any) => void
}

/** gui.popup.add 弹框层回调对象定义 */
export interface PopParams extends UIpopParams {

    /** 父级节点，弹出的界面将显示在该节点上，可选参数 */
    parent?: Node,

    /** 是否显示暗色背景 */
    noModal?: boolean,

    /** 是否触摸背景关闭弹窗 */
    touchClose?: boolean,

    /** 控制暗色背景的透明度 默认为220*/
    opacity?: number;

    /** 遮罩的淡入淡出动作默认有 */
    modalAnim?: boolean,

    /** 点击关闭空白删除节点后的回调方法 */
    touchCloseCallback?: (node: Node, params: any) => void,

    /** 是否跟随游戏相机 */
    isFollow?: boolean,
    /** popup类型的弹窗是否有界面出现动画 */
    isPopAnim?: boolean
}

/** 本类型仅供gui模块内部使用，请勿在功能逻辑中使用 */
export type GuiParams = {
    UUID: string,
    viewEnum: ViewEnum,
    /**预制体加载出来后赋值 */
    zIndex?: number,
    /** 界面预制体所在bundle和具体路径 */
    pathObj: {
        bundle: string, prefabPath: string
    },
    /** 传给组件`onAdded`、`onRemoved`的参数 */
    params: any,
    popParams: PopParams,
    valid: boolean  // 该节点是否有效
}

export enum ViewEnum {
    Loading,
    Hall,
    Confirm,
    Tip
}

export enum ViewType {
    Ui,
    PopUp,
    Tip,
    Notify
}

export const ViewConfig = {
    [ViewEnum.Loading]: { layer: ViewType.Ui, prefabPath: "loading/loading", bundle: "resources", isFollow: null },
    [ViewEnum.Hall]: { layer: ViewType.Ui, prefabPath: "main/prefab/hall", bundle: "resources", isFollow: null },
    [ViewEnum.Confirm]: { layer: ViewType.PopUp, prefabPath: "main/prefab/confirm", bundle: "resources", isFollow: null },
    [ViewEnum.Tip]: { layer: ViewType.Tip, prefabPath: "main/prefab/tip", bundle: "resources", isFollow: null },
}
