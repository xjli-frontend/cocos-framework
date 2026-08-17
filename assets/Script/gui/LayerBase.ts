// /*
//  * 
//  * UI基础层，允许添加多个预制件节点
//  * add     : 添加一个预制件节点到层容器中，该方法将返回一个唯一uuid来标识该操作cc.Node节点。
//  * delete  : 根据uuid删除cc.Node节点，如果节点还在队列中也会被删除, 删除节点可以用gui.delete(node)或this.node.destroy()
//  * get     : 根据uuid获取cc.Node节点，如果节点不存在或者预制件还在队列中，则返回null 。
//  * $delete : 根据预制件路径删除，预制件如在队列中也会被删除，如果该预制件存在多个也会一起删除。
//  * $get    : 根据预制件路径获取当前显示的该预制件的所有cc.Node节点数组。
//  * has     : 判断当前层是否包含 uuid或预制件路径对应的cc.Node节点。
//  * find    : 判断当前层是否包含 uuid或预制件路径对应的cc.Node节点。
//  * size    : 当前层上显示的所有cc.Node节点数。
//  * clear   : 清除所有cc.Node节点，队列当中未创建的任务也会被清除。
//  * 
//  */

import { _decorator, error, instantiate, isValid, log, Mask, Node, Prefab, UITransform } from 'cc';
import { LoadHelper } from "../util/LoadHelper";
import { PopParams, ViewConfig, ViewEnum, GuiParams } from "./Defines";
import DelegateComponent from "./DelegateComponent";

export class LayerBase {
    protected _layer: Node | null = null;
    /**
     * 获取层cc.Node容器
     */
    public get layer(): Node {
        return this._layer;
    }
    public name: string = "LayerUI";
    /**
     * UI基础层，允许添加多个预制件节点
     * @param name 该层名
     * @param container 容器cc.Node
     */
    constructor(name: string, container: Node) {
        this.name = name;
        this._layer = container;
        if (container) {
            container.name = name;
        }
    }
    //    /** 设置层大小 */
    public layout(width: number, height: number) {
        let uiTransformCom = this._layer.addComponent(UITransform)
        if (!uiTransformCom) {
            uiTransformCom = this._layer.addComponent(UITransform)
        }
        this._layer && uiTransformCom.setContentSize(width, height);
    }
    /** 是否开启层遮照 */
    public enableMask(val: boolean) {
        if (!this._layer) {
            error("LayerUI layer is null")
            return;
        }
        if (val) {
            this._layer.addComponent(Mask);
        } else {
            this._layer.getComponent(Mask).destroy();;
        }
    }
    private _uuidCount: number = 1;
    /** 构造一个唯一标识UUID */
    protected UUID(viewEnum: ViewEnum): string {
        const viewConfig = ViewConfig[viewEnum]
        return `${this.name}_${viewConfig.bundle}_${viewConfig.prefabPath}_${this._uuidCount++}`.toLowerCase();
    }
    /**
     * 添加一个预制件节点到层容器中，该方法将返回一个唯一`uuid`来标识该操作节点
     * @param prefabPath 预制件路径
     * @param params     传给组件`onAdded`、`onRemoved`方法的参数。
     * @param popParams  回调函数对象，可选
     */
    add(viewEnum: ViewEnum, params: any, popParams: PopParams = null): string {
        if (!this._layer) {
            error("LayerUI layer is null")
            return;
        }
        const viewConfig = ViewConfig[viewEnum]
        let guiParams: GuiParams = {
            UUID: this.UUID(viewEnum),
            viewEnum: viewEnum,
            pathObj: { bundle: viewConfig.bundle, prefabPath: viewConfig.prefabPath },
            params: params || {},
            popParams: popParams || {},
            valid: true
        };
        this._createView(guiParams);
    }
    protected async _LoadPrefabNode(pathObj) {
        const viewPrefab = await LoadHelper.loadResSync(pathObj.bundle, pathObj.prefabPath, Prefab) as Prefab
        return viewPrefab;
    }
    /**
     * 创建节点界面，可覆盖重写
     * @param prefab 
     * @param guiParams 
     */
    protected async _createView(guiParams: GuiParams) {
        if (!this._layer) {
            error("LayerUI layer is null")
            return null;
        }
        let prefabNode: Prefab = await this._LoadPrefabNode(guiParams.pathObj);
        const childNode = instantiate(prefabNode);
        let comp = childNode.addComponent(DelegateComponent);
        comp.guiParams = guiParams;
        this.layer.addChild(childNode);
        comp.addView();
        return childNode;
    }

    delete(uuid: string): void {
        let children = this.__nodes();
        for (let i = 0; i < children.length; i++) {
            let guiParams = children[i].guiParams;
            if (guiParams.UUID === uuid) {
                children[i].removeView();
                guiParams.valid = false;
                break;
            }
        }
    }

    removeByViewEnum(viewEnum: ViewEnum): void {
        let children = this.__nodes();
        for (let i = 0; i < children.length; i++) {
            let guiParams = children[i].guiParams;
            if (guiParams.viewEnum === viewEnum) {
                children[i].removeView();
                guiParams.valid = false;
                break;
            }
        }
    }

    hasView(viewEnum: ViewEnum) {
        const nodes = this.__nodes();
        for (let index = 0; index < nodes.length; index++) {
            const comp = nodes[index];
            if (comp.guiParams.viewEnum == viewEnum) {
                return true;
            }
        }
        return false;
    }

    protected __nodes(): Array<DelegateComponent> {
        if (!this._layer) {
            error("LayerUI layer is null")
            return [];
        }
        let result: Array<DelegateComponent> = [];
        let children = this.layer.children;
        for (let i = 0; i < children.length; i++) {
            let comp = children[i].getComponent(DelegateComponent);
            if (comp && comp.guiParams && comp.guiParams.valid && isValid(comp)) {
                result.push(comp);
            }
        }
        return result;
    }
    /**
     * ui层节点数量
     * @param prefabPath 
     */
    size(): number {
        return this.__nodes().length;
    }
    /***
     * 清除所有节点
     */
    clear(): void {
        if (!this._layer) {
            error("LayerUI layer is null")
            return;
        }
        this._layer.children.forEach((child: Node) => {
            if (isValid(child) && child.getComponent(DelegateComponent)) {
                child.destroy();
            }
        })
        log(`[ ${this.name} ] clear! childrenCount : ${this._layer.children.length}`);
    }
}


