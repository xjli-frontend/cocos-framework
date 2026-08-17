import { _decorator, Component, Node } from 'cc';
import { PopParams, GuiParams } from "./Defines";

export default class DelegateComponent extends Component {
    guiParams: GuiParams = null;
    private _onBeforeRemoveCalled: number = 0;
    //    /** 设置点击空白是否关闭 */
    set touchClose(val: boolean) {
        let popParams = this.guiParams.popParams;
        popParams.touchClose = val;
    }
    addView() {
        let guiParams = this.guiParams;
        if (!guiParams) {
            return;
        }
        this.applyComponentsFunction(this.node, "onAdded", guiParams.params);
        if (typeof guiParams.popParams.onAdded === "function") {
            guiParams.popParams.onAdded(this.node, guiParams.params);
        }
    }
    /**
     * 删除节点，该方法只能调用一次，将会触发onBeforeRemoved回调
     */
    removeView() {
        let guiParams = this.guiParams;
        if (!guiParams) {
            return;
        }
        if (guiParams.valid && this._onBeforeRemoveCalled === 0) {
            this._onBeforeRemoveCalled = 1;
            this.applyComponentsFunction(this.node, "onBeforeRemove", guiParams.params);
            if (guiParams.popParams && (typeof guiParams.popParams.onBeforeRemove === "function")) {
                guiParams.popParams.onBeforeRemove(this.node, this.onceDestroy.bind(this));
            } else {
                this.node.destroy();
            }
            guiParams.valid = false;
        }
    }

    onceDestroy() {
        if (this._onBeforeRemoveCalled === 1) {
            this.node.destroy();
        }
        this._onBeforeRemoveCalled = 2;
    }

    onDestroy() {
        let guiParams = this.guiParams;
        this.guiParams = null;
        if (!guiParams) {
            return;
        }
        guiParams.valid = false;
        this.applyComponentsFunction(this.node, "onRemoved", guiParams.params);
        if (guiParams.popParams && (typeof guiParams.popParams.onRemoved === "function")) {
            guiParams.popParams.onRemoved(this.node, guiParams.params);
        }
        guiParams.popParams = null;
        guiParams.params = null;
    }

    protected applyComponentsFunction(node: Node, funName: string, params) {
        let components: Array<Component> = (<any>node)._components;
        if (!components) {
            return;
        }
        for (let i = 0; i < components.length; i++) {
            let component: Component = components[i];
            let func = component[funName];
            if (func) func.call(component, params);
        }
    }

    update() {
        let guiParams = this.guiParams;
        if (!guiParams) {
            return;
        }
        if (typeof guiParams.popParams.onUpdate === "function") {
            guiParams.popParams.onUpdate(this.node, guiParams.params);
        }
    }
}


