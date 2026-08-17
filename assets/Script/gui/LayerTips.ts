import { _decorator, error, Node, instantiate, Prefab } from 'cc';
import { LayerBase } from "./LayerBase";
import { GuiParams } from './Defines';
import DelegateComponent from './DelegateComponent';
import Main from '../common/Main';
import { UiHelper } from '../util/UiHelper';

export class LayerTips extends LayerBase {

    constructor(name: string, container: Node) {
        super(name, container);
        this.layer.setSiblingIndex(999);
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
        let $onUpdate = guiParams.popParams.onUpdate;
        const repairPos = () => {
            const nodePos = childNode.getPosition();
            if (guiParams.popParams.isFollow) {
                const cameraPos = Main.gameCamera.node.getPosition();
                childNode.setPosition(cameraPos.x, nodePos.y);
            }
        }
        guiParams.popParams.onUpdate = (node, params) => {
            // 组件删除之后，刷新一下modal背景
            $onUpdate && $onUpdate(node, params);
            repairPos();
        }
        UiHelper.addParent(childNode, this.layer)
        comp.addView();
        guiParams.popParams.onUpdate(childNode, null);
        return childNode;
    }
}



