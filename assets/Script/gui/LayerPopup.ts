
import { _decorator, BlockInputEvents, easing, instantiate, Node, Prefab, Sprite, SpriteFrame, Texture2D, tween, Tween, UIOpacity, UITransform, v3, Vec3 } from 'cc';
import { PopParams, GuiParams, ViewEnum } from "./Defines";
import DelegateComponent from "./DelegateComponent";
import { LayerBase } from "./LayerBase";
import Main from '../common/Main';
import { GameConfig } from '../common/GameConfig';
import { UiHelper } from '../util/UiHelper';
import { AudioMgr } from '../common/AudioManager';
import { PlatHelper } from '../util/PlatHelper';
import { gui } from './GUI';
const showTime = 0.3;
const delayTime = 0;
const ModalOpacity = 220;

export class LayerPopUp extends LayerBase {
    private modalBackLayer: Node | null = null;
    private _isLoading = false;
    constructor(name: string, container: Node) {
        super(name, container);
        this._initModalBackLayer();
    }
    public layout(width: number, height: number) {
        super.layout(width, height);

        if (this.modalBackLayer) {
            const uiTransformCom = this.modalBackLayer.getComponent(UITransform)
            uiTransformCom.width = 2 * GameConfig.screenSize.width;
            uiTransformCom.height = 2 * GameConfig.screenSize.height;
            UiHelper.addParent(this.modalBackLayer, this.layer)
        }
    }
    private _initModalBackLayer() {
        this.modalBackLayer = new Node("ModalBackgroundLayer");
        this.modalBackLayer.setSiblingIndex(0);
        const uiTransformCom = this.modalBackLayer.addComponent(UITransform)
        uiTransformCom.width = 2 * GameConfig.screenSize.width;
        uiTransformCom.height = 2 * GameConfig.screenSize.height;
        this.modalBackLayer.addComponent(BlockInputEvents);
        this.modalBackLayer.active = false;
        const uIOpacityCom = this.modalBackLayer.addComponent(UIOpacity)
        uIOpacityCom.opacity = 255;
        this.initTexture(this.modalBackLayer);

        // 点击模态层背景自动关闭最上层的UI
        this.modalBackLayer.on(Node.EventType.TOUCH_END, this.clickBgHandler, this);
    }

    initTexture(node: Node) {
        const spr = this.modalBackLayer.addComponent(Sprite)
        const spriteFrame = UiHelper.createSimpleSpriteFrame(0, 0, 0, ModalOpacity)
        spr.spriteFrame = spriteFrame
    }

    /** 
     * 是否允许点击穿透
     * @param bool true / false
     */
    touchControll(bool: boolean) {
        this.modalBackLayer.active = bool;
    }
    protected clickBgHandler() {

        let _topNodeComp: DelegateComponent = null;
        let children = this.__nodes();
        for (let i = 0; i < children.length; i++) {
            if (!_topNodeComp) {
                _topNodeComp = children[i];
                continue;
            }
            if (_topNodeComp && _topNodeComp.node.getSiblingIndex() < children[i].node.getSiblingIndex()) {
                _topNodeComp = children[i];
            }
        }
        if (_topNodeComp) {
            if (_topNodeComp.node.getSiblingIndex() < this.modalBackLayer.getSiblingIndex()) {
                return;
            }
            let popParams = _topNodeComp.guiParams.popParams;
            if (popParams.touchClose) {
                popParams.touchCloseCallback && popParams.touchCloseCallback(_topNodeComp.node, _topNodeComp.guiParams);
                this.delete(_topNodeComp.guiParams.UUID);
            }
        }
    }
    /** 查找顶级节点并把背景暗色层放在顶级节点以下 */
    private refreshModalBG() {
        let _topNodeComp: DelegateComponent = null;
        let children = this.__nodes();
        for (let i = 0; i < children.length; i++) {
            let comp = children[i];
            comp.node.setSiblingIndex(comp.guiParams.zIndex);
        }
        for (let i = 0; i < children.length; i++) {
            let comp = children[i];
            if (!_topNodeComp) {
                _topNodeComp = comp;
                continue;
            }
            if (_topNodeComp && _topNodeComp.node.getSiblingIndex() < comp.node.getSiblingIndex()) {
                _topNodeComp = comp;
            }
        }
        if (!_topNodeComp) {
            this.modalBackLayer.active = false;
            if (gui.ui.hasView(ViewEnum.Hall)) {
                PlatHelper.GameClubButtonShowHide(true);
            }
        } else {
            PlatHelper.GameClubButtonShowHide(false);
            this.modalBackLayer.active = true;
            const zIndex = _topNodeComp.node.getSiblingIndex();
            this.modalBackLayer.setSiblingIndex(zIndex - 1);
            let guiParams = _topNodeComp.guiParams;
            let popParams = guiParams.popParams;
            if (!popParams.noModal) {
                if (!popParams.modalAnim) {
                    this.modalBackLayer.getComponent(UIOpacity).opacity = ModalOpacity;
                    Tween.stopAllByTarget(this.modalBackLayer)
                    return;
                }
                if (this.modalBackLayer.getComponent(UIOpacity).opacity == 0) {
                    this.modalBackLayer.getComponent(UIOpacity).opacity = 0;
                    Tween.stopAllByTarget(this.modalBackLayer)
                    tween(this.modalBackLayer.getComponent(UIOpacity))
                        .delay(delayTime)
                        .to(showTime, { opacity: ModalOpacity })
                        .start();
                }
            } else {
                this.modalBackLayer.getComponent(UIOpacity).opacity = 0;
            }
        }
    }
    /** 设置遮罩透明度 */
    setModalOpacity(isTween: boolean = true) {
        if (this.modalBackLayer.getComponent(UIOpacity).opacity != 0) {
            return;
        }
        if (isTween) {
            this.modalBackLayer.getComponent(UIOpacity).opacity = 0;
            Tween.stopAllByTarget(this.modalBackLayer)
            tween(this.modalBackLayer.getComponent(UIOpacity))
                .delay(delayTime)
                .to(showTime, { opacity: ModalOpacity })
                .start();
        } else {
            this.modalBackLayer.getComponent(UIOpacity).opacity = ModalOpacity;
        }
    }
    protected async _createView(guiParams: GuiParams) {
        let popParams = guiParams.popParams;
        if (typeof popParams.modalAnim !== "boolean") {
            popParams.modalAnim = false;
        }
        if (typeof popParams.isPopAnim !== "boolean") {
            popParams.isPopAnim = true;
        }
        let $onRemoved = guiParams.popParams.onRemoved;
        guiParams.popParams.onRemoved = (node, params) => {
            // 组件删除之后，刷新一下modal背景
            $onRemoved && $onRemoved(node, params);
            !this._isLoading && this.refreshModalBG();
        }
        let $onUpdate = guiParams.popParams.onUpdate;
        guiParams.popParams.onUpdate = (node, params) => {
            // 组件删除之后，刷新一下modal背景
            $onUpdate && $onUpdate(node, params);
            if (guiParams.popParams.isFollow) {
                const cameraPos = Main.gameCamera.node.getPosition();
                node.setPosition(cameraPos.x, 0);
                this.modalBackLayer.setPosition(cameraPos.x, 0);
            } else {
                node.setPosition(0, 0);
                this.modalBackLayer.setPosition(0, 0);
            }
        }

        this._isLoading = true;
        let children = this.__nodes();
        let prefabNode: Prefab = await this._LoadPrefabNode(guiParams.pathObj);
        this._isLoading = false;
        const childNode = instantiate(prefabNode);
        let comp = childNode.addComponent(DelegateComponent);
        comp.guiParams = guiParams;
        comp.guiParams.zIndex = (children.length + 1) * 2;
        UiHelper.addParent(childNode, this.layer)
        this.refreshModalBG();
        guiParams.popParams.onUpdate(childNode, null);
        popParams.isPopAnim && this.playPopupAniIn(childNode, 0.5);
        comp.addView();
        popParams.isPopAnim && AudioMgr.inst.playOneShot("uiopen");
        // 弹窗完成
        return childNode;
    }

    /** 弹窗出现动画 */
    private playPopupAniIn(target: Node, duration: number, callback?: Function) {
        if (!target) {
            return;
        }
        target.setScale(0, 0, 0);
        tween(target)
            .to(duration, { scale: new Vec3(1, 1, 1) }, { easing: "backOut" })
            .call(() => {
                callback && callback()
            })
            .start();
    }

}

